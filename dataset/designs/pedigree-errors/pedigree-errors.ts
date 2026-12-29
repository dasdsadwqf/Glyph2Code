import { pedigreePublication, pedigreePublicationFrame } from './pedigree-errors-publication.ts'

const roles = ['sire','novel','dam'] as const
type Role = typeof roles[number]
type Values = Record<Role, number | null>
type Fills = Record<Role, string>
type Grade = 'zero' | 'few' | 'moderate' | 'many' | 'unknown'

interface Layout {
  frame: readonly [number, number]
  glyphBounds: readonly [number, number, number, number]
  band: readonly [number, number]
  fontSize: number
  countOffsetX?: number
  countScaleX?: number
  publication?: typeof pedigreePublication
}

interface Options {
  aggregate: 'mean' | 'max'
  thresholds: readonly [number, number]
  colors: Record<Grade,string>
}

export type PedigreeErrorsInput = {layout: Layout} & (
  {inputKind:'display-proxy'; record:null; observed:{count:number; fills:Fills}} |
  {inputKind:'record'; record:{offspring:Values[] | null} | null; options:Options}
)

const fraction = (value: number) => Number.isFinite(value) && value >= 0 && value <= 1
const rgb = (value: unknown) => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value)
const unknown: Values = {sire:null,novel:null,dam:null}

function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new RangeError(message)
}

function estimate(offspring: Values[], type: Role, aggregate: Options['aggregate']) {
  if (!offspring.length) return null
  let total = 0, maximum = 0
  for (const item of offspring) {
    const value = item[type]
    if (value === null) return null
    total += value
    maximum = Math.max(maximum, value)
  }
  return aggregate === 'mean' ? total / offspring.length : maximum
}

function grade(value: number | null, thresholds: Options['thresholds']): Grade {
  if (value === null) return 'unknown'
  if (value === 0) return 'zero'
  if (value <= thresholds[0]) return 'few'
  if (value <= thresholds[1]) return 'moderate'
  return 'many'
}

export function pedigreeErrorsGeometry(input: PedigreeErrorsInput) {
  const {layout} = input
  const [w,h] = layout.frame, [left,top,right,bottom] = layout.glyphBounds
  const [bandTop,bandBottom] = layout.band
  const offsetX=layout.countOffsetX ?? 0, scaleX=layout.countScaleX ?? 1
  check(layout.publication === undefined || (layout.publication === pedigreePublication
    && w === pedigreePublicationFrame[0] && h === pedigreePublicationFrame[1]), 'Published layout requires the known fixed canvas')
  check([w,h,left,top,right,bottom,bandTop,bandBottom,layout.fontSize].every(Number.isFinite) &&
    0 <= left && left < right && right <= w && 0 <= top && top < bandTop && bandTop < bandBottom && bandBottom < bottom &&
    bottom <= h && layout.fontSize > 0 && layout.fontSize <= bandBottom-bandTop &&
    Number.isFinite(offsetX) && Math.abs(offsetX)<(right-left)/2 && Number.isFinite(scaleX) && scaleX>0,
    'Invalid hexagon, number band or frame size')
  const midX = (left+right)/2
  const geometry = {sire:`${midX},${top} ${right},${bandTop} ${left},${bandTop}`,
    dam:`${left},${bandBottom} ${right},${bandBottom} ${midX},${bottom}`,
    band:{x:left,y:bandTop,width:right-left,height:bandBottom-bandTop},
    label:[midX+offsetX,(bandTop+bandBottom)/2] as const, labelScaleX:scaleX}

  if (input.inputKind === 'display-proxy') {
    const {count,fills} = input.observed
    check(input.record === null && Number.isSafeInteger(count) && count > 0 && roles.every(role=>rgb(fills[role])), 'Supply the printed count and three display colors')
    return {state:input.inputKind,count,fills,geometry,values:unknown}
  }
  check(input.inputKind === 'record', 'Unsupported pedigree input mode')
  if (input.record === null) return {state:'empty',count:null,fills:null,geometry,values:unknown}
  const {offspring} = input.record
  const {aggregate,thresholds,colors} = input.options
  check((aggregate === 'mean' || aggregate === 'max') && Array.isArray(thresholds) && thresholds.length === 2 &&
    thresholds.every(fraction) && thresholds[0] > 0 && thresholds[1] > thresholds[0] && thresholds[1] < 1 &&
    (['zero','few','moderate','many','unknown'] as const).every(entry=>rgb(colors?.[entry])), 'Invalid aggregation rule, threshold or palette')
  check(offspring === null || Array.isArray(offspring) && offspring.every(row=>row && roles.every(role=>row[role]===null || fraction(row[role] as number))),
    'Each descendant needs three error fractions from 0 to 1. Use null for unknown')
  const values = offspring === null ? unknown : {sire:estimate(offspring,'sire',aggregate),
    novel:estimate(offspring,'novel',aggregate),dam:estimate(offspring,'dam',aggregate)}
  const fills = {sire:colors[grade(values.sire,thresholds)],novel:colors[grade(values.novel,thresholds)],dam:colors[grade(values.dam,thresholds)]}
  return {state:input.inputKind,count:offspring?.length ?? null,fills,geometry,values}
}
