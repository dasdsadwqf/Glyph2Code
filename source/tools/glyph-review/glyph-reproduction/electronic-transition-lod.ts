export type ElectronicTransitionLevel = 1 | 2 | 3
export type TransitionSide = 'particle' | 'hole'
export type TransitionPoint = readonly [number, number]
type Box = readonly [number, number, number, number]
type TransferMatrix = readonly (readonly number[])[]

export interface ElectronicTransitionRecord {
  groups: readonly { id: string; gray: number }[]
  transferMatrices: readonly TransferMatrix[] | null
}

export interface TransitionBar {
  id: string
  side: TransitionSide
  groupId: string
  box: Box
  gray: number
}

export interface TransitionStroke {
  from: TransitionPoint
  to: TransitionPoint
  gray: number
  width: number
}

export interface TransitionGuide extends TransitionStroke {
  control1: TransitionPoint
  control2: TransitionPoint
}

export interface ElectronicTransitionDisplay {
  frame: TransitionPoint
  bars: readonly TransitionBar[]
  guides: readonly TransitionGuide[]
  whiskers: readonly TransitionStroke[]
}

export type ElectronicTransitionData =
  | { inputKind: 'record'; level: ElectronicTransitionLevel; record: ElectronicTransitionRecord; layout: { frame: TransitionPoint } }
  | { inputKind: 'display-proxy'; level: ElectronicTransitionLevel; record: { transferMatrices: null }; display: ElectronicTransitionDisplay }

type Charge = { groupId: string; mean: number; deviation: number }
type Statistics = { hole: Charge[]; particle: Charge[]; meanTransfer: number[][] }
type Ribbon = { holeGroup: string; particleGroup: string; path: string }
type Whisker = TransitionStroke & { groupId?: string; side?: TransitionSide }
type State = 'record' | 'unknown' | 'empty' | 'source'

function requireValue(condition: unknown, field: string): asserts condition {
  if (!condition) throw new TypeError(`Electronic transition invalid ${field}`)
}

const finite = (n: number) => Number.isFinite(n) && Math.abs(n) <= 1e6
const positive = (n: number) => finite(n) && n > 0
const gray = (n: number) => Number.isInteger(n) && n >= 0 && n <= 255
const id = (s: string) => typeof s === 'string' && s.trim().length > 0
const point = (p: TransitionPoint) => Array.isArray(p) && p.length === 2 && p.every(finite)
const copyPoint = (p: TransitionPoint): TransitionPoint => [p[0], p[1]]
const zeros = (n: number) => Array<number>(n).fill(0)

function readFrame(frame: TransitionPoint) {
  requireValue(point(frame) && frame.every(positive), 'frame')
  return copyPoint(frame)
}

function readStroke(input: TransitionStroke) {
  requireValue(input && point(input.from) && point(input.to) && gray(input.gray) && positive(input.width), 'stroke')
  return { from: copyPoint(input.from), to: copyPoint(input.to), gray: input.gray, width: input.width }
}

function readDisplay(level: ElectronicTransitionLevel, display: ElectronicTransitionDisplay) {
  requireValue(display, 'display')
  const frame = readFrame(display.frame)
  requireValue(Array.isArray(display.bars) && Array.isArray(display.guides) && Array.isArray(display.whiskers), 'display records')
  requireValue(level !== 1 || !display.guides.length && display.bars.length === 2, 'dominance layer')
  requireValue(level === 3 || !display.whiskers.length, 'deviation layer')
  const slots = new Set<string>()
  const bars = display.bars.map((b: TransitionBar): TransitionBar => {
    requireValue(b && id(b.id) && id(b.groupId) && (b.side === 'particle' || b.side === 'hole') &&
      !slots.has(b.side + '/' + b.groupId) && gray(b.gray), 'bar slot')
    requireValue(Array.isArray(b.box) && b.box.length === 4 && b.box.every(finite) && b.box[2] > 0 && b.box[3] > 0, 'bar box')
    slots.add(b.side + '/' + b.groupId)
    return { id: b.id, side: b.side, groupId: b.groupId,
      box: [b.box[0], b.box[1], b.box[2], b.box[3]], gray: b.gray }
  })
  requireValue(bars.some(b => b.side === 'hole') && bars.some(b => b.side === 'particle'), 'display sides')
  const guides = display.guides.map((edge: TransitionGuide) => {
    requireValue(edge && point(edge.control1) && point(edge.control2), 'guide curve')
    return { ...readStroke(edge), control1: copyPoint(edge.control1), control2: copyPoint(edge.control2) }
  })
  return { frame, bars, guides, whiskers: display.whiskers.map(readStroke) }
}

function stats(record: ElectronicTransitionRecord): Statistics | null {
  const { transferMatrices, groups } = record
  requireValue(Array.isArray(groups) && groups.length > 0 && groups.every(g => g && id(g.id) && gray(g.gray)) &&
    new Set(groups.map(g => g.id)).size === groups.length, 'groups')
  requireValue(transferMatrices === null || Array.isArray(transferMatrices), 'matrices')
  if (!transferMatrices?.length) return null
  const matrices: readonly TransferMatrix[] = transferMatrices
  const size = groups.length
  const count = matrices.length
  const meanTransfer = Array.from({ length: size }, () => zeros(size))
  const members: { hole: number[]; particle: number[] }[] = []
  for (const matrix of matrices) {
    requireValue(Array.isArray(matrix) && matrix.length === size, 'matrix shape')
    const hole = zeros(size), particle = zeros(size)
    let total = 0
    for (let i = 0; i < size; i++) {
      const row = matrix[i]
      requireValue(Array.isArray(row) && row.length === size, 'matrix row')
      for (let j = 0; j < size; j++) {
        const weight = row[j]
        requireValue(Number.isFinite(weight) && weight >= 0 && weight <= 1, 'transfer weight')
        hole[i] += weight
        particle[j] += weight
        total += weight
        meanTransfer[i][j] += weight / count
      }
    }
    requireValue(Math.abs(total - 1) <= 1e-8, 'normalized mass')
    members.push({ hole, particle })
  }
  const charges = (side: TransitionSide): Charge[] => groups.map(({ id }, i) => {
    const mean = members.reduce((sum, member) => sum + member[side][i] / count, 0)
    const deviation = Math.sqrt(members.reduce((sum, member) => sum + (member[side][i] - mean) ** 2 / count, 0))
    return { groupId: id, mean, deviation }
  })
  return { hole: charges('hole'), particle: charges('particle'), meanTransfer }
}

function ribbonPath(xh: number, yh: number, xp: number, yp: number, width: number) {
  const middle = (yh + yp) / 2
  return `M ${xh} ${yh} C ${xh} ${middle} ${xp} ${middle} ${xp} ${yp} H ${xp + width} C ${xp + width} ${middle} ${xh + width} ${middle} ${xh + width} ${yh} Z`
}

function recordGeometry(level: ElectronicTransitionLevel, record: ElectronicTransitionRecord, frame: TransitionPoint, statistics: Statistics) {
  const [w, h] = frame
  const top = h * .08, bottom = h * .77, height = h * .15
  const sides = ['particle', 'hole'] as const
  if (level === 1) {
    const bars = sides.map((side): TransitionBar => {
      const charges = statistics[side]
      const chosen = charges.reduce((a, b) => b.mean > a.mean ? b : a)
      const group = record.groups.find(g => g.id === chosen.groupId)!
      return { id: side + '/' + group.id, side, groupId: group.id,
        box: [w * .22, side === 'particle' ? top : bottom, w * .56, height], gray: group.gray }
    })
    return { bars, ribbons: [], whiskers: [] }
  }
  const gap = w * .17 / Math.max(1, record.groups.length - 1)
  const scale = record.groups.length === 1 ? w * .76 : w * .59
  const slotBars = (side: TransitionSide): TransitionBar[] => {
    let x = w * .12
    return record.groups.map((group, i) => {
      const width = statistics[side][i].mean * scale
      const result: TransitionBar = { id: side + '/' + group.id, side, groupId: group.id,
        box: [x, side === 'particle' ? top : bottom, width, height], gray: group.gray }
      x += width + gap
      return result
    })
  }
  const particles = slotBars('particle'), holes = slotBars('hole')
  const particleCursors = particles.map(bar => bar.box[0])
  const ribbons: Ribbon[] = []
  for (let i = 0; i < holes.length; i++) {
    let holeCursor = holes[i].box[0]
    for (let j = 0; j < particles.length; j++) {
      const width = statistics.meanTransfer[i][j] * scale
      if (width <= 0) continue
      ribbons.push({ holeGroup: holes[i].groupId, particleGroup: particles[j].groupId,
        path: ribbonPath(holeCursor, bottom, particleCursors[j], top + height, width) })
      holeCursor += width
      particleCursors[j] += width
    }
  }
  const whiskers: Whisker[][] = []
  if (level === 3) {
    for (const sideBars of [particles, holes]) {
      sideBars.forEach(({ box: [x, y, width, height], side, groupId }, i) => {
        const deviation = statistics[side][i].deviation * scale
        if (deviation <= 0) return
        const centerY = y + height / 2, tipHeight = height * .42
        const strokes: Whisker[] = []
        for (const [from, to] of [[x, x - deviation], [x + width, x + width + deviation]]) {
          const paint = { gray: 36, width: h * .012 }
          strokes.push(
            { from: [from, centerY], to: [to, centerY], groupId, side, ...paint },
            { from: [to, centerY - tipHeight], to: [to, centerY + tipHeight], groupId, side, ...paint },
          )
        }
        whiskers.push(strokes)
      })
    }
  }
  return { bars: [...particles, ...holes].filter(bar => bar.box[2] > 0), ribbons, whiskers }
}

export function electronicTransitionGeometry(data: ElectronicTransitionData) {
  const level = data?.level
  requireValue(level === 1 || level === 2 || level === 3, 'level')
  if (data.inputKind === 'display-proxy') {
    requireValue(data.record?.transferMatrices === null, 'source matrices')
    const display = readDisplay(level, data.display)
    // Each observed whisker stroke is independent. Raw whiskers are grouped by side.
    return { ...display, whiskers: display.whiskers.map(line => [line] as Whisker[]),
      inputKind: data.inputKind, level, state: 'source' as State, statistics: null, ribbons: [] as Ribbon[] }
  }
  requireValue(data.inputKind === 'record' && data.record && data.layout, 'record')
  const frame = readFrame(data.layout.frame)
  const statistics = stats(data.record)
  const state: State = statistics ? 'record' : data.record.transferMatrices === null ? 'unknown' : 'empty'
  const geometry = statistics ? recordGeometry(level, data.record, frame, statistics) : { bars: [], ribbons: [], whiskers: [] }
  return { ...geometry, frame, inputKind: data.inputKind, level, state, statistics, guides: [] as TransitionGuide[] }
}
