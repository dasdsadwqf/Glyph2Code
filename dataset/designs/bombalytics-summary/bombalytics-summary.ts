import symbols from './bombalytics-symbols.json' with { type: 'json' }

export const BOMBA_METRICS = ['moved', 'laidBomb', 'kicked', 'pickedPower', 'extra', 'range', 'kick'] as const
export type BombaMetric = typeof BOMBA_METRICS[number]
type Box = [x: number, y: number, width: number, height: number]
type Pair<T> = [T, T]
type OutcomeKind = 'win' | 'lose' | 'tie'
type Team = { id: string; metrics: Partial<Record<BombaMetric, number | null>> }
type OutcomeAnchor = { x: number; y: number; size: number }

export interface BombaRecord {
  id: string
  durationStates: number | null
  teams: Pair<Team>
  outcome: { kind: 'win'; winnerId: string } | { kind: 'tie' } | null
  selected: boolean
}

export interface BombaOptions {
  metric: BombaMetric
  metricMax: number
  durationMax: number
}

const colorKeys = [
  'background', 'metricBackground', 'metricFill', 'metricStroke', 'durationFill', 'durationStroke',
  'winColor', 'loseColor', 'tieColor', 'selectionColor', 'unknownColor',
] as const
const widthKeys = ['metricStrokeWidth', 'metricFillStrokeWidth', 'durationStrokeWidth', 'selectionWidth'] as const
type Style = Record<typeof colorKeys[number], string> & Record<typeof widthKeys[number] | 'stateSize', number>

interface BombaDisplay {
  metricFractions: Pair<number | null>
  outcomes: Pair<OutcomeKind | null>
  durationFraction: number | null
  selected: boolean
}

export interface BombaData {
  inputKind: 'record' | 'display-proxy'
  frame: [width: number, height: number]
  layout: {
    metrics: Pair<{ frame: Box; area: Box }>
    outcomes: Pair<OutcomeAnchor>
    duration: Box
    selection: Box | null
  }
  style: Style
  record: BombaRecord | null
  options: BombaOptions | null
  display: BombaDisplay | null
  sourceEvidence?: unknown
  referenceCrop?: readonly [x: number, y: number, width: number, height: number]
  atlasSize?: readonly [width: number, height: number]
}

const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
const positive = (value: unknown) => finite(value) && value > 0
const fraction = (value: unknown) => value === null || (finite(value) && value >= 0 && value <= 1)
const count = (value: unknown) => value === null || (finite(value) && Number.isSafeInteger(value) && value >= 0)
const id = (value: unknown) => typeof value === 'string' && value.trim().length > 0
const metricKey = (value: unknown): value is BombaMetric => BOMBA_METRICS.some(key => key === value)
const outcomeKind = (value: unknown) => value === null || value === 'win' || value === 'lose' || value === 'tie'
const plainObject = (value: unknown): value is Record<string, unknown> => {
  if (typeof value !== 'object' || value === null) return false
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}
const tuple = (value: unknown, length: number, valid: (item: unknown) => boolean) =>
  Array.isArray(value) && value.length === length && [...value].every(valid)
const box = (value: unknown): value is Box =>
  Array.isArray(value) && tuple(value, 4, finite) && positive(value[2]) && positive(value[3])
const mapPair = <T, U>(items: Pair<T>, map: (item: T, i: 0 | 1) => U): Pair<U> =>
  [map(items[0], 0), map(items[1], 1)]

function validatePresentation(data: BombaData) {
  if (!plainObject(data) || !tuple(data.frame, 2, positive)) throw new Error('Canvas dimensions must be finite and positive.')
  const { layout, style } = data
  if (!plainObject(layout) ||
      !tuple(layout.metrics, 2, slot => plainObject(slot) && box(slot.frame) && box(slot.area)) ||
      !tuple(layout.outcomes, 2, anchor => plainObject(anchor) && finite(anchor.x) && finite(anchor.y) && positive(anchor.size)) ||
      !box(layout.duration) || (layout.selection !== null && !box(layout.selection))) {
    throw new Error('Layout requires positions for both metric sets and outcomes, with valid duration and selection regions.')
  }
  if (!plainObject(style) ||
      !colorKeys.every(key => typeof style[key] === 'string' && /^#[0-9a-f]{6}$/i.test(style[key])) ||
      !widthKeys.every(key => finite(style[key]) && style[key] >= 0) || !positive(style.stateSize)) {
    throw new Error('Use six-digit hex colors, a finite nonnegative stroke width and a positive status marker size.')
  }
}

function recordDisplay(record: BombaRecord, options: BombaOptions): BombaDisplay {
  if (!plainObject(record) || !id(record.id) || typeof record.selected !== 'boolean') {
    throw new Error('Match records need valid IDs and Boolean selection states.')
  }
  if (!count(record.durationStates)) throw new Error('Duration requires a nonnegative safe integer state count or null.')
  if (!tuple(record.teams, 2, team => plainObject(team) && id(team.id)) || record.teams[0].id === record.teams[1].id) {
    throw new Error('A match record must contain two teams with distinct IDs.')
  }
  for (const team of record.teams) {
    if (!plainObject(team.metrics) || !Object.entries(team.metrics).every(([key, value]) => metricKey(key) && count(value))) {
      throw new Error('Team metrics require supported keys and nonnegative safe integer counts or null.')
    }
  }
  if (!plainObject(options) || !metricKey(options.metric) || !positive(options.metricMax) || !positive(options.durationMax)) {
    throw new Error('Normalization needs a valid metric and finite positive limit.')
  }

  const { outcome, teams } = record
  let outcomes: BombaDisplay['outcomes'] = [null, null]
  if (outcome !== null) {
    if (!plainObject(outcome)) throw new Error('Match outcomes must be a win, loss, draw or null.')
    if (outcome.kind === 'tie') {
      outcomes = ['tie', 'tie']
    } else if (outcome.kind === 'win' && teams.some(team => team.id === outcome.winnerId)) {
      outcomes = mapPair(teams, team => team.id === outcome.winnerId ? 'win' : 'lose')
    } else {
      throw new Error('Winner must be one of the two competing teams.')
    }
  }

  function normalize(value: number | null, max: number, label: string) {
    if (value === null) return null
    if (value > max) throw new Error(`${label} exceeds the normalization limit ${max}.`)
    return value / max
  }

  return {
    metricFractions: mapPair(teams, team => normalize(team.metrics[options.metric] ?? null, options.metricMax, 'Metric value')),
    durationFraction: normalize(record.durationStates, options.durationMax, 'Duration'),
    outcomes,
    selected: record.selected,
  }
}

function displayValues(data: BombaData): BombaDisplay {
  if (data.inputKind === 'record') {
    if (!data.record || !data.options || data.display !== null) {
      throw new Error('Raw input requires match records and scale with empty proxies.')
    }
    return recordDisplay(data.record, data.options)
  }
  if (data.inputKind !== 'display-proxy' || data.record !== null || data.options !== null || !plainObject(data.display)) {
    throw new Error('Supply display proxies and leave raw records and scale empty.')
  }
  const { display } = data
  if (!tuple(display.metricFractions, 2, fraction) || !fraction(display.durationFraction) || typeof display.selected !== 'boolean') {
    throw new Error('Display proxies require ratios from 0 to 1 or null and a Boolean selection state.')
  }
  if (!tuple(display.outcomes, 2, outcomeKind)) throw new Error('Invalid proxy match outcome.')
  const [first, second] = display.outcomes
  if (first !== null && second !== null) {
    const complementary = { win: 'lose', lose: 'win', tie: 'tie' }
    if (complementary[first] !== second) throw new Error('Conflicting team outcomes in display proxies.')
  }
  return display
}

/** Regenerate through the existing presentation layout while detaching the source evidence. */
export function bombaFromRecord(
  template: BombaData, record: BombaRecord, options: BombaOptions,
): BombaData & { inputKind: 'record'; record: BombaRecord; options: BombaOptions; display: null } {
  validatePresentation(template)
  recordDisplay(record, options)
  const { layout, style } = template
  const { outcome } = record
  const generated: BombaData & { inputKind: 'record'; record: BombaRecord; options: BombaOptions; display: null } = {
    inputKind: 'record',
    frame: [...template.frame],
    layout: {
      metrics: mapPair(layout.metrics, slot => ({ frame: [...slot.frame], area: [...slot.area] })),
      outcomes: mapPair(layout.outcomes, ({ x, y, size }) => ({ x, y, size })),
      duration: [...layout.duration],
      selection: layout.selection && [...layout.selection],
    },
    style: {
      ...Object.fromEntries(colorKeys.map(key => [key, style[key]])) as Record<typeof colorKeys[number], string>,
      ...Object.fromEntries(widthKeys.map(key => [key, style[key]])) as Record<typeof widthKeys[number], number>,
      stateSize: style.stateSize,
    },
    record: {
      id: record.id,
      durationStates: record.durationStates,
      teams: mapPair(record.teams, team => ({ id: team.id, metrics: { ...team.metrics } })),
      outcome: outcome && (outcome.kind === 'tie' ? { kind: 'tie' } : { kind: 'win', winnerId: outcome.winnerId }),
      selected: record.selected,
    },
    options: { metric: options.metric, metricMax: options.metricMax, durationMax: options.durationMax },
    display: null,
  }
  bombaGeometry(generated)
  return generated
}

const rect = ([x, y, width, height]: Box) => ({ x, y, width, height })

function unknownMarker(x: number, y: number, size: number) {
  const bounds: Box = [x - size / 2, y - size, size, size * 1.25]
  return { x, y, size, label: '?', bounds }
}

function bar([x, y, width, height]: Box, value: number | null, stateSize: number) {
  const bottom = y + height
  const fillHeight = value === null ? 0 : height * value
  return {
    fraction: value,
    state: value === null ? 'unknown' : value === 0 ? 'zero' : 'known',
    fill: fillHeight > 0 ? rect([x, bottom - fillHeight, width, fillHeight]) : null,
    marker: value === null ? unknownMarker(x + width / 2, bottom - stateSize / 5, stateSize) : null,
  }
}

const outcomeColor = { win: 'winColor', lose: 'loseColor', tie: 'tieColor' } as const

function outcomeIcon({ x, y, size }: OutcomeAnchor, kind: OutcomeKind, style: Style) {
  const glyph = symbols.icons[kind]
  const scale = size * (kind === 'lose' ? 0.5 : 0.8) / symbols.font.unitsPerEm
  const left = x - glyph.advanceWidth * scale / 2
  // Chrome's hanging baseline for the author's font is 1040 font units above the text baseline.
  const baseline = y + 1040 * scale
  const [xMin, yMin, xMax, yMax] = glyph.bounds
  const bounds: Box = [left + xMin * scale, baseline - yMax * scale, (xMax - xMin) * scale, (yMax - yMin) * scale]
  return {
    kind, d: glyph.d, transform: `translate(${left} ${baseline}) scale(${scale} ${-scale})`,
    fill: style[outcomeColor[kind]], opacity: kind === 'lose' ? 0.5 : 1, bounds,
  }
}

export function bombaGeometry(data: BombaData) {
  validatePresentation(data)
  const display = displayValues(data)
  const { layout, style } = data
  const [width, height] = data.frame
  let left = 0, top = 0, right = width, bottom = height
  function include({ x, y, width, height }: ReturnType<typeof rect>, strokeWidth = 0) {
    const pad = strokeWidth / 2
    left = Math.min(left, x - pad)
    top = Math.min(top, y - pad)
    right = Math.max(right, x + width + pad)
    bottom = Math.max(bottom, y + height + pad)
  }
  function includeBar(geometry: ReturnType<typeof bar>, strokeWidth: number) {
    if (geometry.fill) include(geometry.fill, strokeWidth)
    if (geometry.marker) include(rect(geometry.marker.bounds))
  }

  const metrics = mapPair(layout.metrics, (slot, i) => {
    const result = { frame: rect(slot.frame), ...bar(slot.area, display.metricFractions[i], style.stateSize) }
    include(result.frame, style.metricStrokeWidth)
    includeBar(result, style.metricFillStrokeWidth)
    return result
  })
  const outcomes = mapPair(layout.outcomes, (anchor, i) => {
    const kind = display.outcomes[i]
    const icon = kind === null ? null : outcomeIcon(anchor, kind, style)
    const marker = kind === null ? unknownMarker(anchor.x, anchor.y + style.stateSize, style.stateSize) : null
    if (icon) include(rect(icon.bounds))
    if (marker) include(rect(marker.bounds))
    return { kind, icon, marker }
  })
  const duration = bar(layout.duration, display.durationFraction, style.stateSize)
  includeBar(duration, style.durationStrokeWidth)
  const selection = display.selected && layout.selection ? rect(layout.selection) : null
  if (selection) include(selection, style.selectionWidth)
  const bounds: Box = [left, top, right - left, bottom - top]
  if (!bounds.every(finite)) throw new Error('Layout and stroke width exceed canvas range.')

  return { viewBox: bounds.join(' '), background: rect(bounds), metrics, outcomes, duration, selection }
}
