import { polar } from '../_shared/smartadp.ts'

type Point = readonly [number, number]
type Box = readonly [number, number, number, number]
type RingOffset = readonly [number, number, number]
type Orientation = 'length' | 'horizontal' | 'vertical' | 'angular' | 'radial'

type Seed =
  | { kind: 'line'; from: Point; to: Point }
  | { kind: 'rect'; box: Box }
  | { kind: 'circle'; center: Point; radius: number }

type Operator =
  | { kind: 'input' }
  | { kind: 'repeat'; step: Point }
  | { kind: 'divide'; orientation: Orientation; gapRatio: number; angleDeg?: number }
  | { kind: 'densify'; orientation: Exclude<Orientation, 'radial'>; angleDeg?: number; backdropRatio?: number }

interface Style {
  background: string
  stroke: string
  strokeWidth: number
  dotRadius: number
  dotFill: string
  fill: string
  backdropFill: string
  guideStroke: string
  guideWidth: number
  guideDash: Point
  guideDashOffset?: number
}

interface RectDensifyPresentation {
  outline: readonly [Point, Point, Point, Point]
  strokeWidth: number
  cornerRadius: number
  interiorRadius: number
}

interface RepeatRectPresentation {
  outline: readonly [Point, Point, Point, Point]
  strokeWidth: number
  vertexRadius: number
}

interface Calibration {
  repeatRect?: RepeatRectPresentation
  rectDensify?: RectDensifyPresentation
  repeatLastOffset?: Point
  vertexOffsets?: readonly Point[]
  guideOffsets?: readonly Point[]
  guideSpanOffsets?: readonly Point[]
  ringOffsets?: readonly RingOffset[]
  spokeAngleOffsets?: readonly number[]
  backdropOffset?: Point
}

export interface MscOperatorsRecord {
  id: string
  rows: readonly { id: string; key: string | null }[]
}

export interface MscOperatorsOptions {
  missing: 'exclude' | 'separate'
}

type Presentation = { frame: Box; seed: Seed; operator: Operator; style: Style }
type RecordData = Presentation & {
  inputKind: 'record'; record: MscOperatorsRecord; options: MscOperatorsOptions; display: null
}
type DisplayData = Presentation & {
  inputKind: 'display-proxy'; display: { count: number; calibration?: Calibration }; record: null; options: null
  sourceEvidence?: unknown; referenceCrop?: Box; atlasSize?: Point
}
export type MscOperatorsData = RecordData | DisplayData

type LayerRole = 'line' | 'polyline' | 'fill' | 'outline' | 'vertex' | 'guide' | 'spoke' | 'ring' | 'polygon' | 'backdrop'
type Layer = {
  id: string
  kind: 'line' | 'polyline' | 'rect' | 'circle' | 'polygon'
  role: LayerRole
  attrs: Record<string, number | string>
}

const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
const positive = (value: unknown) => finite(value) && value > 0
const rgb = (value: unknown) => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value)
const paint = (value: unknown) => value === 'none' || rgb(value)
const id = (value: unknown) => typeof value === 'string' && value.trim().length > 0
const object = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
const keys = (value: unknown, allowed: readonly string[]) => object(value) &&
  Object.keys(value).every(key => allowed.includes(key))
const numericTuple = (value: unknown, length: number) =>
  Array.isArray(value) && value.length === length && Array.from(value).every(finite)
const optionalNumber = (value: unknown) => value === undefined || finite(value)
const zero: Point = [0, 0]

function fail(message: string): never {
  throw new Error(`MSC ${message}`)
}

function checkedCoordinate(value: number) {
  if (!finite(value)) fail('Generated coordinates exceed the finite range.')
  return value
}

function presentationOf(data: Presentation): Presentation {
  const { frame, seed, operator, style } = data
  if (!numericTuple(frame, 4)) fail('Canvas coordinates require four finite values.')
  const [x, y, width, height] = frame
  if (!positive(width) || !positive(height) || checkedCoordinate(x + width) <= x || checkedCoordinate(y + height) <= y)
    fail('Canvas dimensions must be representable and positive.')

  if (!object(seed)) fail('Invalid seed mark.')
  let copiedSeed: Seed
  switch (seed.kind) {
    case 'line':
      if (!keys(seed, ['kind', 'from', 'to']) || !numericTuple(seed.from, 2) || !numericTuple(seed.to, 2) ||
          (seed.from[0] === seed.to[0] && seed.from[1] === seed.to[1])) fail('Segment requires two distinct finite endpoints.')
      checkedCoordinate(seed.to[0] - seed.from[0])
      checkedCoordinate(seed.to[1] - seed.from[1])
      copiedSeed = { kind: 'line', from: [...seed.from], to: [...seed.to] }
      break
    case 'rect':
      if (!keys(seed, ['kind', 'box']) || !numericTuple(seed.box, 4) ||
          !positive(seed.box[2] - seed.box[0]) || !positive(seed.box[3] - seed.box[1])) fail('Rectangle bounds must define positive dimensions.')
      copiedSeed = { kind: 'rect', box: [...seed.box] }
      break
    case 'circle':
      if (!keys(seed, ['kind', 'center', 'radius']) || !numericTuple(seed.center, 2) || !positive(seed.radius))
        fail('Circle requires a finite center and positive radius.')
      copiedSeed = { kind: 'circle', center: [...seed.center], radius: seed.radius }
      break
    default: fail('Invalid seed mark.')
  }

  if (!object(operator)) fail('Invalid mark operator.')
  let copiedOperator: Operator
  switch (operator.kind) {
    case 'input':
      if (!keys(operator, ['kind'])) fail('Invalid operator parameters for the input mark.')
      copiedOperator = { kind: 'input' }
      break
    case 'repeat':
      if (!keys(operator, ['kind', 'step']) || !numericTuple(operator.step, 2) || operator.step.every(value => value === 0))
        fail('Repetition offset must be a finite nonzero two-dimensional vector.')
      copiedOperator = { kind: 'repeat', step: [...operator.step] }
      break
    case 'divide':
    case 'densify': {
      const { orientation, angleDeg } = operator
      const compatible = seed.kind === 'line' ? orientation === 'length'
        : seed.kind === 'rect' ? orientation === 'horizontal' || orientation === 'vertical'
          : orientation === 'angular' || (orientation === 'radial' && operator.kind === 'divide')
      if (!compatible || !optionalNumber(angleDeg) || (angleDeg !== undefined && orientation !== 'angular'))
        fail('Operator direction or starting angle disagrees with mark type.')
      if (operator.kind === 'divide') {
        if (!keys(operator, ['kind', 'orientation', 'gapRatio', 'angleDeg']) ||
            !finite(operator.gapRatio) || operator.gapRatio < 0 || operator.gapRatio >= 1 ||
            (seed.kind === 'circle' && operator.gapRatio !== 0)) fail('Invalid split gap ratio.')
      } else if (!keys(operator, ['kind', 'orientation', 'angleDeg', 'backdropRatio']) ||
          (operator.backdropRatio !== undefined && (seed.kind !== 'circle' || !positive(operator.backdropRatio)))) {
        fail('Invalid densify operator base ratio.')
      }
      copiedOperator = { ...operator }
      break
    }
    default: fail('Invalid mark operator.')
  }

  if (!keys(style, ['background', 'stroke', 'strokeWidth', 'dotRadius', 'dotFill', 'fill', 'backdropFill',
    'guideStroke', 'guideWidth', 'guideDash', 'guideDashOffset']) ||
    ![style.background, style.stroke, style.dotFill, style.guideStroke].every(rgb) ||
    ![style.fill, style.backdropFill].every(paint) || ![style.strokeWidth, style.dotRadius, style.guideWidth].every(positive) ||
    !numericTuple(style.guideDash, 2) || !style.guideDash.every(positive) ||
    !positive(style.guideDash[0] + style.guideDash[1]) || !optionalNumber(style.guideDashOffset)) {
    fail('Invalid color, stroke width, dot radius or guide dash pattern.')
  }
  return { frame: [...frame], seed: copiedSeed, operator: copiedOperator, style: { ...style, guideDash: [...style.guideDash] } }
}

function categoriesOf(record: MscOperatorsRecord, options: MscOperatorsOptions) {
  if (!keys(record, ['id', 'rows']) || !id(record.id) || !Array.isArray(record.rows)) fail('Records need an ID and data rows.')
  if (!keys(options, ['missing']) || (options.missing !== 'exclude' && options.missing !== 'separate'))
    fail('Missing category policy must be exclude or separate.')
  const rowIds = new Set<string>()
  const categories = new Set<string | null>()
  for (const row of record.rows) {
    if (!keys(row, ['id', 'key']) || !id(row.id) || (row.key !== null && typeof row.key !== 'string') || rowIds.has(row.id))
      fail('Rows need distinct IDs and string or null categories.')
    rowIds.add(row.id)
    if (row.key !== null || options.missing === 'separate') categories.add(row.key)
  }
  return [...categories]
}

function displayCalibration(presentation: Presentation, count: number, calibration?: Calibration): Calibration {
  if (calibration === undefined) return {}
  if (!keys(calibration, ['repeatLastOffset', 'vertexOffsets', 'guideOffsets', 'guideSpanOffsets',
    'ringOffsets', 'spokeAngleOffsets', 'backdropOffset', 'rectDensify', 'repeatRect'])) fail('Invalid source display calibration structure.')
  const { seed, operator } = presentation
  const rectDensify = calibration.rectDensify
  if (rectDensify !== undefined) {
    if (seed.kind !== 'rect' || operator.kind !== 'densify' || count < 2 ||
        !keys(rectDensify, ['outline', 'strokeWidth', 'cornerRadius', 'interiorRadius']) ||
        !Array.isArray(rectDensify.outline) || rectDensify.outline.length !== 4 ||
        !rectDensify.outline.every(point => numericTuple(point, 2)) ||
        ![rectDensify.strokeWidth, rectDensify.cornerRadius, rectDensify.interiorRadius].every(positive)) {
      fail('Invalid source display outline or dot style for rectangle densification.')
    }
    const [tl, tr, br, bl] = rectDensify.outline
    const width = tr[0] - tl[0]
    if (!positive(width) || tl[0] !== bl[0] || tr[0] !== br[0] ||
        tl[1] >= bl[1] || tr[1] >= br[1] ||
        Math.abs(tr[1] - tl[1]) > width || Math.abs(br[1] - bl[1]) > width) {
      fail('Source display outline for rectangle densification must be an ordered quadrilateral.')
    }
  }
  const repeatRect = calibration.repeatRect
  if (repeatRect !== undefined) {
    if (seed.kind !== 'rect' || operator.kind !== 'repeat' || count < 2 ||
        !keys(repeatRect, ['outline', 'strokeWidth', 'vertexRadius']) ||
        !Array.isArray(repeatRect.outline) || repeatRect.outline.length !== 4 ||
        !repeatRect.outline.every(point => numericTuple(point, 2)) ||
        ![repeatRect.strokeWidth, repeatRect.vertexRadius].every(positive)) {
      fail('Invalid source display outline or dot style for rectangle repetition.')
    }
    const [tl, tr, br, bl] = repeatRect.outline
    const height = bl[1] - tl[1]
    if (!positive(height) || tl[1] !== tr[1] || bl[1] !== br[1] ||
        tl[0] >= tr[0] || bl[0] >= br[0] ||
        Math.abs(tl[0] - bl[0]) > height || Math.abs(tr[0] - br[0]) > height) {
      fail('Source display outline for rectangle repetition must be an ordered quadrilateral.')
    }
  }
  const replicated = operator.kind === 'input' ? Math.min(count, 1) : count
  const densified = operator.kind === 'densify'
  const vertexCount = seed.kind === 'line' ? (densified ? count : 2 * replicated)
    : seed.kind === 'rect' ? (densified ? 2 * count : operator.kind === 'divide' ? 0 : 4 * replicated)
      : densified ? count : 0
  const guideCount = densified && seed.kind === 'rect' ? Math.max(0, count - 2) : 0
  const ringCount = operator.kind === 'divide' && operator.orientation === 'radial' ? count : 0
  const spokeCount = operator.kind === 'divide' && operator.orientation === 'angular' ? count : 0
  const vectorArray = (value: unknown, expected: number, tupleSize: number) => value === undefined ||
    (expected > 0 && Array.isArray(value) && value.length === expected && Array.from(value).every(item => numericTuple(item, tupleSize)))
  if ((calibration.repeatLastOffset !== undefined &&
      (operator.kind !== 'repeat' || count < 2 || !numericTuple(calibration.repeatLastOffset, 2))) ||
      (calibration.backdropOffset !== undefined &&
       (!densified || seed.kind !== 'circle' || !numericTuple(calibration.backdropOffset, 2))) ||
      !vectorArray(calibration.vertexOffsets, vertexCount, 2) || !vectorArray(calibration.guideOffsets, guideCount, 2) ||
      !vectorArray(calibration.guideSpanOffsets, guideCount, 2) || !vectorArray(calibration.ringOffsets, ringCount, 3) ||
      (calibration.spokeAngleOffsets !== undefined && (!spokeCount || !numericTuple(calibration.spokeAngleOffsets, spokeCount)))) {
    fail('Source display calibration must match the operator and number of generated marks.')
  }
  return calibration
}

const translate = (point: Point, delta: Point): Point => [point[0] + delta[0], point[1] + delta[1]]
const between = (from: Point, to: Point, fraction: number): Point => fraction === 0 ? from : fraction === 1 ? to : [
  from[0] + (to[0] - from[0]) * fraction,
  from[1] + (to[1] - from[1]) * fraction,
]

function createDrawing(frame: Box, style: Style) {
  const [x, y, width, height] = frame
  let left = x
  let top = y
  let right = x + width
  let bottom = y + height
  const layers: Layer[] = []
  const stroke = { stroke: style.stroke, 'stroke-width': style.strokeWidth }
  const roleCounters = new Map<LayerRole, number>()

  function include(a: number, b: number, c: number, d: number) {
    left = Math.min(left, checkedCoordinate(a))
    top = Math.min(top, checkedCoordinate(b))
    right = Math.max(right, checkedCoordinate(c))
    bottom = Math.max(bottom, checkedCoordinate(d))
  }

  function add(kind: Layer['kind'], role: LayerRole, attrs: Layer['attrs']) {
    const index = roleCounters.get(role) ?? 0
    roleCounters.set(role, index + 1)
    layers.push({ id: `${role}-${index}`, role, kind, attrs })
  }

  function line(from: Point, to: Point, role: 'line' | 'spoke' | 'guide', dashOffset = 0) {
    const [x1, y1] = from
    const [x2, y2] = to
    const length = Math.hypot(x2 - x1, y2 - y1)
    if (!positive(length)) fail('Generated segments require representable positive lengths.')
    const lineWidth = role === 'guide' ? style.guideWidth : style.strokeWidth
    const dx = Math.abs(y2 - y1) / length * lineWidth / 2
    const dy = Math.abs(x2 - x1) / length * lineWidth / 2
    include(Math.min(x1, x2) - dx, Math.min(y1, y2) - dy, Math.max(x1, x2) + dx, Math.max(y1, y2) + dy)
    const appearance = role === 'guide' ? {
      stroke: style.guideStroke,
      'stroke-width': lineWidth,
      'stroke-dasharray': style.guideDash.join(' '),
      'stroke-dashoffset': checkedCoordinate((style.guideDashOffset ?? 0) + dashOffset),
    } : stroke
    add('line', role, { x1, y1, x2, y2, ...appearance, 'stroke-linecap': 'butt' })
  }

  function rect(box: Box, paint: 'combined' | 'fill' | 'outline' = 'combined') {
    const [x, y, right, bottom] = box
    const width = right - x
    const height = bottom - y
    if (!positive(width) || !positive(height)) fail('Generated rectangles require representable positive dimensions.')
    const half = paint === 'fill' ? 0 : style.strokeWidth / 2
    include(x - half, y - half, right + half, bottom + half)
    const fill = paint === 'outline' ? 'none' : style.fill
    add('rect', paint === 'fill' ? 'fill' : 'outline', { x, y, width, height, ...(paint === 'fill' ? {} : stroke), fill })
  }

  function sourceOutline(profile: Pick<RepeatRectPresentation, 'outline' | 'strokeWidth'>,
                         fill = 'none', shift?: Point) {
    const points = shift ? profile.outline.map(point => translate(point, shift)) : profile.outline
    const margin = profile.strokeWidth * 2
    for (const [x, y] of points) include(x - margin, y - margin, x + margin, y + margin)
    add('polygon', 'outline', {
      points: points.map(point => point.join(',')).join(' '),
      stroke: style.stroke, 'stroke-width': profile.strokeWidth, fill,
    })
  }

  function circle(center: Point, radius: number, role: 'outline' | 'vertex' | 'backdrop' | 'ring') {
    const [cx, cy] = center
    const outlined = role === 'outline' || role === 'ring'
    const outer = radius + (outlined ? style.strokeWidth / 2 : 0)
    if (!positive(radius) || !positive(outer) || cx + radius <= cx || cx - radius >= cx ||
        cy + radius <= cy || cy - radius >= cy) fail('Generated circles require representable positive radii.')
    include(cx - outer, cy - outer, cx + outer, cy + outer)
    const fill = role === 'vertex' ? style.dotFill : role === 'backdrop' ? style.backdropFill : style.fill
    add('circle', role, { cx, cy, r: radius, fill, ...(outlined ? stroke : {}) })
  }

  function joined(points: Point[], kind: 'polyline' | 'polygon') {
    const half = style.strokeWidth / 2
    for (const [x, y] of points) include(x - half, y - half, x + half, y + half)
    add(kind, kind, {
      points: points.map(point => point.join(',')).join(' '), ...stroke,
      fill: kind === 'polygon' ? style.fill : 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    })
  }

  function bounds(): Box {
    return [left, top, checkedCoordinate(right - left), checkedCoordinate(bottom - top)]
  }

  return { line, rect, sourceOutline, circle, joined, bounds, layers }
}

function generate(presentation: Presentation, count: number, calibration: Calibration) {
  const { frame, seed, operator, style } = presentation
  const draw = createDrawing(frame, style)
  if (!count) return draw

  let vertexIndex = 0
  const calibratedVertex = (point: Point) => translate(point, calibration.vertexOffsets?.[vertexIndex++] ?? zero)
  const dot = (point: Point) => draw.circle(point, style.dotRadius, 'vertex')
  const atAngle = (center: Point, radius: number, angle: number): Point => {
    const { x, y } = polar(center[0], center[1], radius, checkedCoordinate(angle) % 360)
    return [x, y]
  }

  if (operator.kind === 'input' || operator.kind === 'repeat') {
    for (let index = 0; index < (operator.kind === 'input' ? 1 : count); index++) {
      const step = operator.kind === 'repeat' ? operator.step : zero
      const drift = operator.kind === 'repeat' && index === count - 1 ? calibration.repeatLastOffset ?? zero : zero
      const shift: Point = [step[0] * index + drift[0], step[1] * index + drift[1]]
      if (seed.kind === 'line') {
        const from = translate(seed.from, shift)
        const to = translate(seed.to, shift)
        draw.line(from, to, 'line')
        dot(calibratedVertex(from))
        dot(calibratedVertex(to))
      } else if (seed.kind === 'rect') {
        const [left, top, right, bottom] = seed.box
        const [a, b] = translate([left, top], shift)
        const [c, d] = translate([right, bottom], shift)
        const profile = calibration.repeatRect
        if (profile) draw.sourceOutline(profile, style.fill, shift)
        else draw.rect([a, b, c, d])
        for (const point of [[a, b], [c, b], [c, d], [a, d]] as Point[]) {
          draw.circle(calibratedVertex(point), profile?.vertexRadius ?? style.dotRadius, 'vertex')
        }
      } else {
        draw.circle(translate(seed.center, shift), seed.radius, 'outline')
      }
    }
    return draw
  }

  if (operator.kind === 'divide') {
    if (seed.kind === 'circle') {
      if (operator.orientation === 'angular') draw.circle(seed.center, seed.radius, 'outline')
      for (let index = 0; index < count; index++) {
        if (operator.orientation === 'angular') {
          const angle = (operator.angleDeg ?? -90) + (index / count) * 360 + (calibration.spokeAngleOffsets?.[index] ?? 0)
          draw.line(seed.center, atAngle(seed.center, seed.radius, angle), 'spoke')
        } else {
          const [dx, dy, dr] = calibration.ringOffsets?.[index] ?? [0, 0, 0]
          draw.circle(translate(seed.center, [dx, dy]), seed.radius * ((count - index) / count) + dr, 'ring')
        }
      }
      return draw
    }

    const slot = 1 / (count - operator.gapRatio)
    for (let index = 0; index < count; index++) {
      const begin = index * slot
      const end = index === count - 1 ? 1 : (index + 1 - operator.gapRatio) * slot
      if (seed.kind === 'line') {
        const from = between(seed.from, seed.to, begin)
        const to = between(seed.from, seed.to, end)
        draw.line(from, to, 'line')
        dot(calibratedVertex(from))
        dot(calibratedVertex(to))
      } else {
        const [left, top, right, bottom] = seed.box
        const [a, b] = between([left, top], [right, bottom], begin)
        const [c, d] = between([left, top], [right, bottom], end)
        draw.rect(operator.orientation === 'horizontal' ? [a, top, c, bottom] : [left, b, right, d])
      }
    }
    return draw
  }

  const station = (index: number) => count === 1 ? 0.5 : index / (count - 1)
  if (seed.kind === 'line') {
    const points = Array.from({ length: count }, (_, index) => calibratedVertex(between(seed.from, seed.to, station(index))))
    draw.joined(count === 1 ? [seed.from, seed.to] : points, 'polyline')
    points.forEach(dot)
  } else if (seed.kind === 'rect') {
    const [left, top, right, bottom] = seed.box
    const horizontal = operator.orientation === 'horizontal'
    draw.rect(seed.box, 'fill')
    for (let index = 1; index < count - 1; index++) {
      const [x, y] = between([left, top], [right, bottom], station(index))
      const [offset, phase] = calibration.guideOffsets?.[index - 1] ?? zero
      const [start, end] = calibration.guideSpanOffsets?.[index - 1] ?? zero
      if (horizontal) draw.line([x + offset, top + start], [x + offset, bottom + end], 'guide', phase)
      else draw.line([left + start, y + offset], [right + end, y + offset], 'guide', phase)
    }
    const profile = calibration.rectDensify
    if (profile) draw.sourceOutline(profile)
    else draw.rect(seed.box, 'outline')
    for (let index = 0; index < count; index++) {
      const [x, y] = between([left, top], [right, bottom], station(index))
      const radius = index === 0 || index === count - 1 ? profile?.cornerRadius : profile?.interiorRadius
      draw.circle(calibratedVertex(horizontal ? [x, top] : [left, y]), radius ?? style.dotRadius, 'vertex')
      draw.circle(calibratedVertex(horizontal ? [x, bottom] : [right, y]), radius ?? style.dotRadius, 'vertex')
    }
  } else {
    if (count < 3) fail('Densifying a circle into a polygon requires at least 3 distinct categories.')
    draw.circle(translate(seed.center, calibration.backdropOffset ?? zero),
      seed.radius * (operator.backdropRatio ?? 1), 'backdrop')
    const vertices = Array.from({ length: count }, (_, index) => calibratedVertex(
      atAngle(seed.center, seed.radius, (operator.angleDeg ?? -90) + (index / count) * 360),
    ))
    draw.joined(vertices, 'polygon')
  }
  return draw
}

const presentationKeys = ['frame', 'seed', 'operator', 'style', 'inputKind', 'record', 'options', 'display']
// Display counts have no corresponding rows to bound allocation from an edited JSON document.
const maxDisplayCount = 10_000

export function mscOperatorsGeometry(data: MscOperatorsData) {
  if (!object(data)) fail('Input must be a raw record or source display proxy.')
  const presentation = presentationOf(data)
  let count: number
  let categories: (string | null)[] | null = null
  let recordId: string | null = null
  let calibration: Calibration = {}
  if (data.inputKind === 'record' && data.display === null && keys(data, presentationKeys)) {
    categories = categoriesOf(data.record, data.options)
    count = categories.length
    recordId = data.record.id
  } else if (data.inputKind === 'display-proxy' && data.record === null && data.options === null &&
      keys(data, [...presentationKeys, 'sourceEvidence', 'referenceCrop', 'atlasSize']) &&
      keys(data.display, ['count', 'calibration'])) {
    count = data.display.count
    if (!Number.isSafeInteger(count) || count < 0 || count > maxDisplayCount) fail('Source display category count must be an integer from 0 to 10000.')
    calibration = displayCalibration(presentation, count, data.display.calibration)
  } else {
    fail('Input must be a raw record or source display proxy.')
  }
  const drawing = generate(presentation, count, calibration)
  const frame = drawing.bounds()
  return {
    inputKind: data.inputKind, state: !count ? 'empty' : data.inputKind === 'record' ? 'known' : 'display',
    recordId, count, categories, frame, viewBox: frame.join(' '), background: presentation.style.background,
    seed: presentation.seed.kind, operator: presentation.operator.kind,
    orientation: 'orientation' in presentation.operator ? presentation.operator.orientation : null,
    layers: drawing.layers,
  }
}

export function mscOperatorsWithRecord(
  template: MscOperatorsData, record: MscOperatorsRecord, options: MscOperatorsOptions,
): RecordData {
  if (!object(template)) fail('Supply a valid mark, operator, canvas and style.')
  const presentation = presentationOf(template)
  categoriesOf(record, options)
  const result: RecordData = {
    ...presentation, inputKind: 'record', display: null,
    record: { id: record.id, rows: record.rows.map(({ id, key }) => ({ id, key })) },
    options: { missing: options.missing },
  }
  mscOperatorsGeometry(result)
  return result
}
