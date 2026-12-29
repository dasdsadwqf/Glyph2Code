type Trend = 'rising' | 'falling' | 'stable' | 'unstable'
type EventKind = 'state' | 'control'
type Icon = 'star' | 'cross' | 'diamond' | 'drops'

interface EcoalEventLayout {
  frame: readonly [number, number]
  iconWidth: number
  margin: number
  fontSize: number
  background: string
  outline: string
  trendColor: string
  textColor: string
}

interface EventRecord {
  stage: string | null
  sensor: {id: string; name: string; type: string} | null
  eventKind: EventKind | null
  trend: Trend | null
}

type FrameRect = readonly [number, number, number, number]

interface PublicationRegistration {
  cardBox: FrameRect
  cardStroke: number
  stageBox: FrameRect
  trendBox: FrameRect
  sensor: {cx: number; cy: number; radius: number; strokeWidth: number; iconRadius: number}
  label: {prefixX: number; nameX: number; baseline: number; fontSize: number; nameScale: readonly [number, number]; edgeSoftness: number}
}

export type EcoalEventInput = {layout: EcoalEventLayout} & (
  {inputKind: 'display-proxy'; record: null; observed: {stageColor: string; icon: Icon; sensorName: string; eventKind: EventKind; trend: Trend}; publication?: PublicationRegistration} |
  {inputKind: 'record'; record: EventRecord | null; options: {stageColors: Record<string, string>; sensorIcons: Record<string, Icon>}}
)

const trends = ['rising', 'falling', 'stable', 'unstable']
const icons = ['star', 'cross', 'diamond', 'drops']
const color = (value: unknown) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
const labelText = (value: unknown) => typeof value === 'string' && value.trim() !== '' && value.length <= 80

function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new RangeError(message)
}

function resolvedStyle(input: EcoalEventInput) {
  if (input.inputKind === 'display-proxy') {
    const {stageColor, icon, sensorName, eventKind, trend} = input.observed
    check(input.record === null && color(stageColor) && icons.includes(icon) && labelText(sensorName), 'Invalid source phase color or sensor')
    return {state: input.inputKind, stageColor, icon, sensorName, eventKind, trend, unknownFields: ['stage', 'sensorId']}
  }
  check(input.inputKind === 'record', 'Unsupported event input mode')
  const {record, options} = input
  if (record === null) return {state: 'empty', stageColor: null, icon: null, sensorName: null, eventKind: null, trend: null, unknownFields: [] as string[]}
  check(options && typeof options.stageColors === 'object' && typeof options.sensorIcons === 'object', 'New records need phase colors and a sensor icon table')
  const {stage, sensor, eventKind, trend} = record
  const stageColor = stage === null ? null : Object.hasOwn(options.stageColors, stage) ? options.stageColors[stage] : undefined
  check(stageColor === null || labelText(stage) && color(stageColor), 'Each phase needs a configured color. Use null for unknown')
  check(sensor === null || labelText(sensor.id) && labelText(sensor.type) && labelText(sensor.name), 'Sensor requires ID, type and name')
  const icon = sensor === null ? null : Object.hasOwn(options.sensorIcons, sensor.type) ? options.sensorIcons[sensor.type] : undefined
  check(icon === null || icon !== undefined && icons.includes(icon), 'Type must match a configured sensor icon. Use null for an unknown sensor')
  const unknownFields = Object.entries({stage, sensor, eventKind, trend}).flatMap(([key,value]) => value === null ? [key] : [])
  return {state: input.inputKind, stageColor, icon, sensorName: sensor?.name ?? null, eventKind, trend, unknownFields}
}

function iconPath(icon: Icon | null, radius: number) {
  switch (icon) {
    case 'star': {
      const points = Array.from({length: 10}, (_, i) => {
        const angle = Math.PI * (i / 5 - .5)
        const r = radius * (i % 2 === 0 ? 1 : .49)
        return `${r * Math.cos(angle)} ${r * Math.sin(angle)}`
      })
      return `M${points.join('L')}Z`
    }
    case 'cross': {
      const d = radius / 3
      return `M${-d} ${-radius}H${d}V${-d}H${radius}V${d}H${d}V${radius}H${-d}V${d}H${-radius}V${-d}H${-d}Z`
    }
    case 'diamond': return `M0 ${-radius}L${radius} 0 0 ${radius} ${-radius} 0Z`
    case 'drops': return `M0 ${-radius}Q${radius} 0 ${radius*.6} ${radius*.5}Q0 ${radius*1.4} ${-radius*.6} ${radius*.5}Q${-radius} 0 0 ${-radius}Z`
    default: return null
  }
}

function trendPath(trend: Trend | null, left: number, top: number, right: number, bottom: number) {
  const mid = (top + bottom) / 2, span = right - left
  switch (trend) {
    case 'rising': return `M${left} ${bottom}L${right} ${top}V${bottom}Z`
    case 'falling': return `M${left} ${top}L${right} ${bottom}H${left}Z`
    case 'stable': return `M${left} ${mid}H${right}V${bottom}H${left}Z`
    case 'unstable': return `M${left} ${mid}Q${left+span*.125} ${top} ${left+span*.25} ${mid}T${left+span*.5} ${mid}T${left+span*.75} ${mid}T${right} ${mid}V${bottom}H${left}Z`
    default: return null
  }
}

function checkPublication(publication: PublicationRegistration, width: number, height: number) {
  const {cardBox, cardStroke, stageBox, trendBox, sensor, label} = publication
  const frameRect = ([x, y, w, h]: FrameRect) => x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= width && y + h <= height
  const [left, top, right, bottom] = trendBox
  check(frameRect(cardBox) && frameRect(stageBox) && frameRect([left, top, right-left, bottom-top]) &&
    Number.isFinite(cardStroke) && cardStroke > 0 && cardStroke <= 5,
  'Invalid source card frame, phase block or trend boundary')
  const {cx, cy, radius, strokeWidth, iconRadius} = sensor
  const outerRadius = radius + strokeWidth/2
  check(radius > iconRadius && iconRadius > 0 && strokeWidth > 0 &&
    frameRect([cx-outerRadius, cy-outerRadius, outerRadius*2, outerRadius*2]), 'Invalid source sensor position or scale')
  check(label.prefixX >= 0 && label.nameX > label.prefixX && label.nameX < width &&
    label.baseline > 0 && label.baseline < height && label.fontSize > 0 && label.fontSize <= height &&
    label.nameScale.every(scale => Number.isFinite(scale) && scale >= .8 && scale <= 1.2) &&
    Number.isFinite(label.edgeSoftness) && label.edgeSoftness >= 0 && label.edgeSoftness <= 2,
  'Invalid source character position or scale')
}

export function ecoalEventGeometry(input: EcoalEventInput) {
  const {layout} = input
  const [width, height] = layout.frame
  const {margin, iconWidth, fontSize} = layout
  check([width, height, margin, iconWidth, fontSize].every(v => Number.isFinite(v) && v > 0) &&
    width > iconWidth + 3*margin && height > 2*margin && fontSize <= height,
  'Invalid event card size, margin or font scale')
  check([layout.background, layout.outline, layout.trendColor, layout.textColor].every(color), 'Display colors must be six-digit RGB')
  const result = resolvedStyle(input)
  const {sensorName, eventKind, trend, icon} = result
  check(trend === null || trends.includes(trend), 'Unsupported trend category')
  check(eventKind === null || eventKind === 'state' || eventKind === 'control', 'Event must be state S or control V, or null if unknown')
  const publication = input.inputKind === 'display-proxy' ? input.publication : undefined
  if (publication) checkPublication(publication, width, height)
  const iconRadius = Math.min(iconWidth, height-2*margin) * .34
  const eventPrefix = eventKind === 'state' ? 'S' : eventKind === 'control' ? 'V' : '?'
  const label = `${eventPrefix} ${sensorName ?? '?'}`
  const trendBox: FrameRect = publication?.trendBox ?? [margin + iconWidth, margin, width-margin, height-margin]
  return {...result, label, eventPrefix, iconRadius, width, height, publication,
    sensorShape: iconPath(icon, publication?.sensor.iconRadius ?? iconRadius*.78),
    trendShape: trendPath(trend, ...trendBox)}
}
