import {area, curveMonotoneY} from 'd3-shape'

type Point = readonly [number, number]
type Sample = {at: number; width: number}
type SideState = 'display-estimate' | 'known' | 'absent' | 'unknown'

export type ConceptEvaRecord = {
  concept: string
  /** One occurrence count per source section, in document order. */
  documentSections: readonly number[] | null
  /** One occurrence count per summary sentence, in sentence order. */
  summarySentences: readonly number[] | null
  dominance: {metric: 'frequency' | 'tf-idf'; value: number} | null
  selected: boolean | null
  iteration: 1 | 2
}

export type ConceptEvaScales = {
  maxDominance: number
  maxDocumentShare: number
  summaryBandwidth: number
  maxSummaryDensity: number
}

export type ConceptEvaLayout = {
  frame: Point
  center: Point
  minRadius: number
  maxRadius: number
}

type ConceptEvaStyle = {documentColor: string; summaryColor: string; selectionColor: string; selectionWidth: number}

export type ConceptEvaPublicationGuide = {
  role: 'selection' | 'document' | 'summary'
  from: Point
  tip: Point
  shaftWidth: number
  headWidth: number
  headLength: number
  notchDepth: number
  color: string
}

export type ConceptEvaPublicationHistogram = {
  inputKind: 'publication-histogram'
  concept: string
  frame: Point
  axis: {x: number; top: number; height: number; width: number; color: string}
  sectionWidths: readonly number[]
  documentColor: string
  background: string
}

export type ConceptEvaInput = {
  inputKind: 'display-proxy'
  record: null
  scales: null
  layout: ConceptEvaLayout
  style: ConceptEvaStyle
  publicationGuides?: readonly ConceptEvaPublicationGuide[]
  projection: {radius: number; sectionWidths: readonly number[]; summaryProfile: readonly Sample[]; ring: boolean}
} | {
  inputKind: 'record'
  record: ConceptEvaRecord
  scales: ConceptEvaScales
  layout?: ConceptEvaLayout
} | ConceptEvaPublicationHistogram

const defaultLayout: ConceptEvaLayout = {frame: [220, 220], center: [110, 110], minRadius: 36, maxRadius: 97}
const defaultStyle: ConceptEvaStyle = {
  documentColor: '#88d2bb', summaryColor: '#a7b7d8', selectionColor: '#ff9e73', selectionWidth: 2,
}
const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n)
const rgb = (value: unknown) => typeof value === 'string' && /^#[a-f\d]{6}$/i.test(value)

function publicationGuide({role, from, tip, shaftWidth, headWidth, headLength, notchDepth, color}: ConceptEvaPublicationGuide) {
  if (!['selection', 'document', 'summary'].includes(role) || ![from, tip].every(p => p?.length === 2 && p.every(finite)) ||
      ![shaftWidth, headWidth, headLength, notchDepth].every(finite) || !rgb(color)) {
    throw new Error('invalid publication arrow')
  }
  const dx = tip[0]-from[0], dy = tip[1]-from[1]
  const length = Math.hypot(dx,dy)
  if (!Number.isFinite(length) || shaftWidth <= 0 || headWidth <= shaftWidth || notchDepth < 0 ||
      headLength <= notchDepth || headLength >= length) throw new Error('invalid publication arrow dimensions')
  const h = headWidth / 2, s = shaftWidth / 2
  const shoulder = length - headLength
  const join = length - notchDepth - (headLength - notchDepth) * (shaftWidth / headWidth)
  const points = [[0,-s], [join,-s], [shoulder,-h], [length,0], [shoulder,h], [join,s], [0,s]]
    .map(([x,y]) => `${from[0]+(dx*x-dy*y)/length},${from[1]+(dy*x+dx*y)/length}`).join(' ')
  return {role, color, points}
}

function validatedLayout(l: ConceptEvaLayout) {
  const [width, height] = l.frame ?? []
  if (l.frame?.length !== 2 || !Number.isInteger(width) || !Number.isInteger(height) ||
      width <= 0 || height <= 0 || width > 2048 || height > 2048 || l.center?.length !== 2 ||
      !l.center.every(finite) || !finite(l.minRadius) || !finite(l.maxRadius) ||
      l.minRadius <= 0 || l.maxRadius < l.minRadius) throw new Error('invalid circle layout')
  const [x, y] = l.center
  if (x - l.maxRadius < 0 || x + l.maxRadius > width || y - l.maxRadius < 0 || y + l.maxRadius > height) {
    throw new Error('circle does not fit its frame')
  }
}

function shares(values: readonly number[] | null, name: string) {
  if (values === null) return {state: 'unknown' as SideState, weights: [] as number[]}
  if (!Array.isArray(values) || values.some(v => !Number.isSafeInteger(v) || v < 0)) throw new Error(`invalid ${name}`)
  const total = values.reduce((sum, value) => sum + value, 0)
  if (!Number.isSafeInteger(total)) throw new Error(`invalid ${name} total`)
  return {state: (total ? 'known' : 'absent') as SideState,
    weights: values.map(value => total ? value / total : 0)}
}

function normalizedRecord(data: Extract<ConceptEvaInput, {inputKind: 'record'}>, l: ConceptEvaLayout) {
  const {record: r, scales: s} = data
  if (!r || typeof r.concept !== 'string' || !r.concept.trim() ||
      (r.iteration !== 1 && r.iteration !== 2) || !(r.selected === null || typeof r.selected === 'boolean')) {
    throw new Error('invalid concept or selection state')
  }
  if (!s || ![s.maxDominance, s.maxDocumentShare, s.summaryBandwidth, s.maxSummaryDensity].every(n => finite(n) && n > 0) ||
      s.maxDocumentShare > 1 || s.summaryBandwidth > 1) throw new Error('invalid shared concept scales')
  const doc = shares(r.documentSections, 'documentSections')
  const summary = shares(r.summarySentences, 'summarySentences')
  const size = r.dominance
  if (size !== null) {
    if (!size || (size.metric !== 'frequency' && size.metric !== 'tf-idf') ||
        !finite(size.value) || size.value < 0 || size.value > s.maxDominance) throw new Error('invalid dominance or maxDominance')
    if (size.metric === 'frequency' && !Number.isSafeInteger(size.value)) throw new Error('frequency must be an occurrence count')
  }
  if (doc.weights.some(v => v > s.maxDocumentShare)) throw new Error('document share exceeds maxDocumentShare')
  const points = summary.weights.flatMap((weight, i) =>
    weight ? [{mean: (i + .5) / summary.weights.length, weight}] : [])
  const profile: Sample[] = points.length ? Array.from({length: 129}, (_, i) => {
    const at = i / 128
    const pdf = points.reduce((sum, p) => {
      const z = (at - p.mean) / s.summaryBandwidth
      return sum + p.weight * Math.exp(-.5 * z * z)
    }, 0) / (s.summaryBandwidth * Math.sqrt(2 * Math.PI))
    if (!finite(pdf) || pdf > s.maxSummaryDensity) throw new Error('summary density exceeds maxSummaryDensity')
    return {at, width: pdf / s.maxSummaryDensity}
  }) : []
  const radius = size === null ? l.maxRadius : l.minRadius + (l.maxRadius - l.minRadius) * (size.value / s.maxDominance)
  return {sections: doc.weights, widths: doc.weights.map(v => v / s.maxDocumentShare), profile, radius,
    documentState: doc.state, summaryState: summary.state, dominanceState: size ? size.metric : 'unknown',
    ring: r.iteration === 1 && r.selected === true, style: defaultStyle, concept: r.concept}
}

function projected(data: Extract<ConceptEvaInput, {inputKind: 'display-proxy'}>, l: ConceptEvaLayout) {
  const {projection: p, style} = data
  const fraction = (x: unknown): x is number => finite(x) && x >= 0 && x <= 1
  if (data.record !== null || data.scales !== null || !p || !finite(p.radius) ||
      p.radius < l.minRadius || p.radius > l.maxRadius || typeof p.ring !== 'boolean' ||
      !Array.isArray(p.sectionWidths) || !p.sectionWidths.every(fraction) ||
      !Array.isArray(p.summaryProfile) || p.summaryProfile.length < 2 ||
      p.summaryProfile.some((v, i) => !fraction(v?.width) || !fraction(v.at) ||
        (i > 0 && p.summaryProfile[i - 1]!.at >= v.at)) ||
      !style || ![style.documentColor, style.summaryColor, style.selectionColor].every(rgb) ||
      !finite(style.selectionWidth) || style.selectionWidth <= 0) throw new Error('invalid observed concept glyph')
  return {sections: [] as number[], widths: p.sectionWidths, profile: p.summaryProfile,
    radius: p.radius, documentState: 'display-estimate' as SideState, summaryState: 'display-estimate' as SideState,
    dominanceState: 'display-estimate', ring: p.ring, style, concept: null}
}

function publicationHistogram(data: ConceptEvaPublicationHistogram) {
  const {axis, frame, sectionWidths, concept, background, documentColor} = data
  if (typeof concept !== 'string' || !concept.trim() || frame?.length !== 2 ||
      !frame.every(n => Number.isSafeInteger(n) && n > 0 && n <= 2048) ||
      !axis || ![axis.x, axis.top, axis.height, axis.width].every(finite) ||
      axis.x <= 0 || axis.top < 0 || axis.height <= 0 || axis.top + axis.height > frame[1] ||
      axis.width <= 0 || axis.x + axis.width > frame[0] || ![background, documentColor, axis.color].every(rgb)) {
    throw new Error('Source histogram requires valid name, canvas, central axis and colors')
  }
  if (!Array.isArray(sectionWidths) || !sectionWidths.length ||
      sectionWidths.some(width => !finite(width) || width < 0 || width > axis.x)) {
    throw new Error('Section widths must fit left of the central axis')
  }
  const height = axis.height / sectionWidths.length
  const bars = sectionWidths.flatMap((width, index) => width === 0 ? [] :
    [{index, x: axis.x - width, y: axis.top + height * index, width, height}])
  return {
    inputKind: data.inputKind, layout: {frame,center:[axis.x,axis.top + axis.height/2] as Point},
    axis, background, concept, bars, radius: null, widths: sectionWidths, sections: [], profile: [],
    documentState:'display-estimate' as const, summaryState:'absent' as const, dominanceState:'unknown',
    style:{...defaultStyle,documentColor}, ring:false, summaryPath:'', guides:[],
  }
}

export function conceptEvaGeometry(data: ConceptEvaInput) {
  if (data?.inputKind === 'publication-histogram') return publicationHistogram(data)
  if (!data || (data.inputKind !== 'record' && data.inputKind !== 'display-proxy')) throw new Error('invalid input kind')
  const layout = data.layout ?? defaultLayout
  validatedLayout(layout)
  const geom = data.inputKind === 'record' ? normalizedRecord(data, layout) : projected(data, layout)
  const guides = data.inputKind === 'display-proxy' ? (data.publicationGuides ?? []).map(publicationGuide) : []
  if (new Set(guides.map(guide => guide.role)).size !== guides.length) throw new Error('duplicate publication arrow')
  const {radius, widths, profile} = geom
  const [x, y] = layout.center
  const toY = (at: number) => y - radius + 2 * radius * at
  const interval = widths.length ? 2 * radius / widths.length : 0
  const bars = widths.flatMap((v, index) => v === 0 ? [] : [
    {index, x: x - v * radius, y: toY(index / widths.length), width: v * radius, height: interval},
  ])
  const summaryPath = profile.length ?
    area<Sample>().y(p => toY(p.at)).x0(x).x1(p => x + radius * p.width).curve(curveMonotoneY)(profile) ?? '' : ''
  return {...geom, inputKind: data.inputKind, layout, bars, summaryPath, guides, axis:null, background:'#fff'}
}

export function prepareConceptEvaGlyph(record: ConceptEvaRecord, scales: ConceptEvaScales,
  layout?: ConceptEvaLayout): ConceptEvaInput {
  const input = {inputKind: 'record', record, scales, layout} as const
  conceptEvaGeometry(input)
  return structuredClone(input)
}
