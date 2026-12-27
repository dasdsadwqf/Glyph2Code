export type GardenPoint = readonly [number, number]
export type GardenActivityCategory = 'work' | 'creative' | 'fun'

export interface GardenActivity {
  id: string
  category: GardenActivityCategory | null
  hour: number | null
}

export interface GardenPlantRecord {
  day: string | null
  domainHours: GardenPoint
  spineRange: GardenPoint
  activities: readonly GardenActivity[]
}

export interface GardenPlantLayout {
  frame: GardenPoint
  spine: readonly GardenPoint[]
  spineWidth: number
  spineColor?: string
  symbolLength?: number
}

export interface GardenObservedSymbol {
  activityId: string
  root: GardenPoint
  tip: GardenPoint
  width: number
  fill?: string
}

export type DataGardenPlantData =
  | { inputKind: 'record'; record: GardenPlantRecord; layout: GardenPlantLayout }
  | {
    inputKind: 'display-proxy'
    record: GardenPlantRecord
    layout: GardenPlantLayout
    symbols: readonly GardenObservedSymbol[]
  }

const forms = {
  work: [
    { d: 'M0 0 C.21 -.32 .62 -.68 1 0 C.68 .35 .33 .65 0 0Z', fill: '#58b750' },
  ],
  creative: [
    { d: 'M.05 .07 C-.01 -.3 .18 -.48 .39 -.47 C.49 -.57 .76 -.55 .86 -.4 C1 -.29 1 .1 .88 .28 C.79 .49 .48 .59 .32 .45 C.17 .36 .07 .27 .05 .07Z', fill: '#bc2028' },
    { d: 'M.37 .29 C.21 .15 .29 -.27 .55 -.34 C.71 -.46 .89 -.29 .83 -.13 C.81 .02 .71 .11 .61 .09 C.73 -.04 .76 -.24 .59 -.2 C.4 -.16 .38 .07 .48 .15Z', fill: '#9b1d27' },
    { d: 'M.43 .35 C.59 .33 .79 .19 .9 .07 C.84 .29 .67 .45 .43 .35Z', fill: '#ca3540' },
  ],
  fun: [
    { d: 'M0 .02 Q.05 -.21 .16 -.16 Q.16 -.42 .32 -.35 Q.39 -.62 .53 -.46 Q.66 -.59 .73 -.36 Q.91 -.46 .88 -.24 Q1 -.21 .97 -.04 Q1 .13 .86 .19 Q.93 .4 .72 .34 Q.63 .58 .48 .39 Q.31 .56 .25 .35 Q.05 .4 .12 .21 Q-.03 .18 0 .02Z', fill: '#aa716e', stroke: '#8f5b70' },
    { d: 'M.19 .09 C.12 -.02 .26 -.27 .41 -.24 C.43 -.45 .69 -.37 .68 -.23 C.92 -.27 .88 -.01 .72 .03 C.89 .19 .63 .36 .54 .19 C.37 .39 .18 .25 .19 .09Z', fill: '#dfc767', stroke: '#6d5c4b' },
    { d: 'M.35 .06 Q.21 -.05 .43 -.13 Q.55 -.03 .45 .05 Q.65 .12 .69 -.11 Q.76 .07 .64 .17 Q.49 .26 .35 .06Z', fill: '#877044' },
  ],
} satisfies Record<GardenActivityCategory, { d: string; fill: string; stroke?: string }[]>

const dimensions = { work: [1, .32], creative: [.49, .37], fun: [.62, .56] } as const
const radiansToDegrees = 180 / Math.PI

function requireGarden(condition: unknown, field: string): asserts condition {
  if (!condition) throw new TypeError(`DataGarden invalid ${field}`)
}

function displayNumber(value: number, limit = 1e6) {
  return Number.isFinite(value) && Math.abs(value) <= limit
}

function pair(value: GardenPoint) {
  return Array.isArray(value) && value.length === 2 && value.every(n => displayNumber(n))
}

function color(value: string) {
  return typeof value === 'string' && /^#[\da-f]{6}$/i.test(value)
}

function category(value: GardenActivity['category']): value is GardenActivityCategory {
  return typeof value === 'string' && Object.hasOwn(forms, value)
}

function makeSymbol(id: string, mark: GardenActivityCategory, root: GardenPoint,
                    length: number, width: number, angle: number, fill?: string) {
  const shapes: { d: string; fill: string; stroke?: string }[] = forms[mark].map((shape, i) =>
    ({ ...shape, fill: i === 0 && fill ? fill : shape.fill }))
  return {
    id, category: mark, root: [root[0], root[1]] as GardenPoint, length, width, angle, shapes,
    transform: `translate(${root[0]} ${root[1]}) rotate(${angle}) scale(${length} ${width})`,
  }
}

function spineSegments(points: readonly GardenPoint[]) {
  requireGarden(Array.isArray(points) && points.length >= 2 && points.every(pair), 'spine')
  let total = 0
  const segments = points.slice(1).flatMap((b, i) => {
    const a = points[i]
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const step = Math.hypot(dx, dy)
    if (!step) return []
    const offset = total
    total += step
    return [{ a, dx, dy, step, offset, end: total }]
  })
  requireGarden(total > 0 && displayNumber(total), 'spine length')
  return { segments, total }
}

export function dataGardenPlantGeometry(data: DataGardenPlantData) {
  requireGarden(data?.inputKind === 'record' || data?.inputKind === 'display-proxy', 'input kind')
  const { layout, record } = data
  requireGarden(layout && pair(layout.frame) && layout.frame.every(n => n > 0), 'frame')
  requireGarden(layout.spineWidth > 0 && displayNumber(layout.spineWidth), 'spine width')
  const spineColor = layout.spineColor ?? '#aaa5a2'
  const symbolLength = layout.symbolLength ?? 31
  requireGarden(color(spineColor), 'spine color')
  requireGarden(symbolLength > 0 && displayNumber(symbolLength), 'symbol length')
  const { segments, total } = spineSegments(layout.spine)
  requireGarden(record && (record.day === null || typeof record.day === 'string'), 'day')
  const { domainHours, spineRange } = record
  const activities = record.activities
  requireGarden(pair(domainHours) && domainHours.every(n => n >= 0 && n <= 24)
    && domainHours[0] !== domainHours[1], 'hour domain')
  requireGarden(pair(spineRange) && spineRange.every(n => n >= 0 && n <= 1), 'spine range')
  requireGarden(Array.isArray(record.activities), 'activities')
  const byId = new Map<string, GardenActivity>()
  for (const item of activities) {
    requireGarden(item && typeof item.id === 'string' && item.id.trim() && !byId.has(item.id), 'activity id')
    requireGarden(item.category === null || category(item.category), 'activity category')
    requireGarden(item.hour === null || Number.isFinite(item.hour) && item.hour >= 0 && item.hour <= 24, 'activity time')
    requireGarden(data.inputKind === 'record' || item.hour === null, 'source activity time')
    byId.set(item.id, item)
  }
  const placed = new Set<string>()
  const symbols: ReturnType<typeof makeSymbol>[] = []
  if (data.inputKind === 'display-proxy') {
    requireGarden(Array.isArray(data.symbols), 'source symbols')
    for (const { activityId, root, tip, width, fill } of data.symbols) {
      const activity = byId.get(activityId)
      requireGarden(activity && category(activity.category) && !placed.has(activityId), 'source symbol ownership')
      requireGarden(pair(root) && pair(tip) && width > 0 && displayNumber(width), 'source symbol geometry')
      requireGarden(fill === undefined || color(fill), 'source symbol color')
      const dx = tip[0] - root[0]
      const dy = tip[1] - root[1]
      const length = Math.hypot(dx, dy)
      requireGarden(length > 0 && displayNumber(length), 'source symbol length')
      symbols.push(makeSymbol(activityId, activity.category, root, length, width,
        Math.atan2(dy, dx) * radiansToDegrees, fill))
      placed.add(activityId)
    }
  } else {
    for (const [index, { id, category: mark, hour }] of activities.entries()) {
      if (mark === null || hour === null) continue
      const time = Math.min(1, Math.max(0, (hour - domainHours[0]) / (domainHours[1] - domainHours[0])))
      const distance = total * (spineRange[0] + time * (spineRange[1] - spineRange[0]))
      const segment = segments.find(line => distance <= line.end) ?? segments[segments.length - 1]
      const progress = (distance - segment.offset) / segment.step
      const root: GardenPoint = [segment.a[0] + progress * segment.dx, segment.a[1] + progress * segment.dy]
      const tangent = Math.atan2(segment.dy, segment.dx) * radiansToDegrees
      const angle = mark === 'work' ? tangent + (index % 2 ? 60 : -60) : -78
      const [lengthRatio, widthRatio] = dimensions[mark]
      symbols.push(makeSymbol(id, mark, root, symbolLength * lengthRatio, symbolLength * widthRatio, angle))
      placed.add(id)
    }
  }
  const spine = layout.spine.map(point => point.join(',')).join(' ')
  return {
    inputKind: data.inputKind, day: record.day, frame: [...layout.frame] as GardenPoint,
    spine, spineColor, spineWidth: layout.spineWidth,
    symbols, unplaced: activities.filter(activity => !placed.has(activity.id)).map(activity => activity.id),
  }
}
