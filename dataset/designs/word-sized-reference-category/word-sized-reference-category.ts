type Point = readonly [number, number]
type Bounds = readonly [number, number, number, number]

export type WordSizedReferenceCategory =
  | { axis: 'overlap'; category: 'disjoint' | 'overlapping' | null }
  | { axis: 'hierarchy'; category: 'flat' | 'hierarchical' | null }

export interface ReferenceCategoryLayout {
  frame: Point
  glyphBounds: Bounds
  edgeSoftness?: number
}

export type WordSizedReferenceCategoryData = {
  record: WordSizedReferenceCategory
  layout: ReferenceCategoryLayout
} & (
  | { inputKind: 'record' }
  | { inputKind: 'source-example'; sourceKey: string; sourceRule: { top: number; height: number } }
)

interface Ring {
  centerX: number
  centerY: number
  radius: number
  width: number
}

interface Bar {
  x: number
  y: number
  width: number
  height: number
  role: 'branch' | 'leaf'
}

function branch(x: number, y: number, width: number, height: number): Bar {
  return { x, y, width, height, role: 'branch' }
}

function symbolGeometry(category: WordSizedReferenceCategory['category']) {
  const ring = (centerX: number): Ring => ({ centerX, centerY: 65, radius: 55, width: 20 })
  switch (category) {
    case 'disjoint':
      return { span: [266, 130], rings: [ring(65), ring(201)], bars: [] }
    case 'overlapping':
      return { span: [205, 130], rings: [ring(65), ring(140)], bars: [] }
    case 'flat':
    case 'hierarchical': {
      const leafTop = category === 'flat' ? 6 : 38
      const leaves = [0, 19, 39, 59, 78].map(x => ({
        x, y: leafTop, width: 6, height: 52 - leafTop, role: 'leaf' as const,
      }))
      const branches = category === 'flat'
        ? [branch(0, 0, 84, 6)]
        : [branch(33, 0, 6, 15), branch(10, 15, 55, 6), branch(10, 21, 6, 11),
           branch(59, 21, 6, 11), branch(0, 32, 25, 6), branch(39, 32, 45, 6)]
      return { span: [84, 52], rings: [], bars: [...branches, ...leaves] }
    }
    default:
      return { span: [1, 1], rings: [], bars: [] }
  }
}

interface InkStrip {
  x: number
  y: number
  width: number
  color: string
}

function gaussianCoverage(distance: number) {
  const z = Math.abs(distance) / .7
  const t = 1 / (1 + .2316419 * z)
  const tail = .3989422804014327 * Math.exp(-z * z / 2) * t *
    (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))))
  return distance < 0 ? tail : 1 - tail
}

function printRingCoverage(rings: readonly Ring[], layout: ReferenceCategoryLayout): InkStrip[] {
  const { frame: [frameWidth, frameHeight], glyphBounds: [left, top, width, height] } = layout
  const scaleX = width / 266
  const scaleY = height / 130
  const projectedScale = Math.sqrt(scaleX * scaleY)
  const xStart = Math.max(0, Math.floor(left) - 4)
  const yStart = Math.max(0, Math.floor(top) - 4)
  const xEnd = Math.min(frameWidth, Math.ceil(left + width) + 4)
  const yEnd = Math.min(frameHeight, Math.ceil(top + height) + 4)
  const hex = (channel: number) => Math.round(channel).toString(16).padStart(2, '0')
  const strips: InkStrip[] = []
  for (let y = yStart; y < yEnd; y++) {
    const v = (y + .5 - top) / scaleY
    let strip: InkStrip | undefined
    for (let x = xStart; x < xEnd; x++) {
      const u = (x + .5 - left) / scaleX
      const signedDistance = Math.max(...rings.map(ring =>
        ring.width / 2 - Math.abs(Math.hypot(u - ring.centerX, v - ring.centerY) - ring.radius)))
      const alpha = gaussianCoverage(signedDistance * projectedScale)
      if (alpha < .5 / 255) {
        strip = undefined
        continue
      }
      // The embedded print scan darkens red slightly at its antialiased boundaries.
      const red = hex(255 - alpha * 63 - 85 * alpha * (1 - alpha))
      const gray = hex(255 * (1 - alpha))
      const color = '#' + red + gray + gray
      if (strip?.color === color) {
        strip.width++
      } else {
        strip = { x, y, width: 1, color }
        strips.push(strip)
      }
    }
  }
  return strips
}

export function wordSizedReferenceCategoryGeometry(data: WordSizedReferenceCategoryData) {
  if (!data || (data.inputKind !== 'record' && data.inputKind !== 'source-example')) {
    throw new RangeError('Invalid input kind.')
  }
  const { record, layout } = data
  const overlap = record?.axis === 'overlap' &&
    [null, 'disjoint', 'overlapping'].includes(record.category)
  const hierarchy = record?.axis === 'hierarchy' &&
    [null, 'flat', 'hierarchical'].includes(record.category)
  if (!overlap && !hierarchy) throw new RangeError('Invalid reference category for the chosen axis.')

  if (!layout || !Array.isArray(layout.frame) || !Array.isArray(layout.glyphBounds)) {
    throw new RangeError('Invalid layout.')
  }
  const { frame, glyphBounds, edgeSoftness = 0 } = layout
  if (frame.length !== 2 || frame.some(value => !Number.isFinite(value) || value <= 0 || value > 4096)) {
    throw new RangeError('Invalid layout frame.')
  }
  const [x, y, width, height] = glyphBounds
  const source = data.inputKind === 'source-example'
  if (glyphBounds.length !== 4 || !glyphBounds.every(Number.isFinite) ||
      x < 0 || y < 0 || width <= 0 || height <= 0 ||
      x + width > frame[0] + (source ? width * .1 : 0) ||
      y + height > frame[1]) {
    throw new RangeError('Invalid glyph bounds.')
  }
  if (!Number.isFinite(edgeSoftness) || edgeSoftness < 0 || edgeSoftness > 3) {
    throw new RangeError('Invalid edge softness.')
  }
  const rule = source ? data.sourceRule : null
  if (source && (!data.sourceKey || !rule || !Number.isFinite(rule.top) || !Number.isFinite(rule.height) ||
      rule.top < 0 || rule.height <= 0 || rule.top + rule.height > y)) {
    throw new RangeError('Invalid source rule.')
  }
  const { span, rings, bars } = symbolGeometry(record.category)
  const transform = `matrix(${width / span[0]!} 0 0 ${height / span[1]!} ${x} ${y})`
  const samplePrint = source && record.category === 'disjoint' &&
    frame.every(Number.isInteger) && frame[0] * frame[1] <= 65_536
  const publicationStrips = samplePrint ? printRingCoverage(rings, layout) : []
  return { frame, transform, rings, bars, rule, edgeSoftness, publicationStrips, state: record.category ? 'ready' : 'unknown' }
}
