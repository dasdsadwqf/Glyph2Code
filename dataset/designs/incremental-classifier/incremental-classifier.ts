const labels = ['positive', 'negative'] as const
export type ClassifierLabel = typeof labels[number]
type Box = readonly [x: number, y: number, width: number, height: number]
type Frame = readonly [width: number, height: number]
type ByLabel<T> = Record<ClassifierLabel, T>
type Layers<T> = { predicted: T; annotated: T; correct: T }

export interface ClassifierDocument {
  id: string
  annotation: ClassifierLabel | null
  prediction: ClassifierLabel | null
}

export interface ClassifierRecord {
  id: string
  documents: readonly ClassifierDocument[]
}

/** Caller-selected scale for raw records. The source figure does not supply this choice. */
export interface ClassifierOptions {
  denominator: 'prediction' | 'collection'
}

interface RowLayout {
  box: Box
  thinFraction: number
  tallFraction: number
}

interface ClassifierPresentation {
  frame: Frame
  layout: ByLabel<RowLayout>
  style: {
    background: string
    positivePredicted: string
    positiveAnnotated: string
    negativePredicted: string
    negativeAnnotated: string
    unknownColor: string
    stateSize: number
    softness?: number
  }
}

type Fractions = Layers<number | null>
type Counts = Layers<number>
type ClassifierRawData = ClassifierPresentation & {
  inputKind: 'record'
  record: ClassifierRecord
  options: ClassifierOptions
  display: null
}
type ClassifierProxyData = ClassifierPresentation & {
  inputKind: 'display-proxy'
  record: null
  options: null
  display: ByLabel<Fractions>
}

export type ClassifierData = (ClassifierRawData | ClassifierProxyData) & {
  sourceEvidence?: unknown
  referenceCrop?: Box
  atlasSize?: Frame
}

type RowState = 'known' | 'zero' | 'unknown' | 'empty' | 'no-reference'
type RowValues = {
  fractions: Fractions
  state: RowState
  counts: Counts | null
}
type InputValues = {
  positive: RowValues
  negative: RowValues
  totalCount: number | null
  recordId: string | null
}
type Rect = { x: number; y: number; width: number; height: number }
type Marker = { x: number; y: number; size: number; label: '?' }
type RowGeometry = RowValues & Layers<Rect | null> & { marker: Marker | null }

const isFiniteNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
const isPositive = (value: unknown): value is number => isFiniteNumber(value) && value > 0
const isFraction = (value: unknown): value is number | null =>
  value === null || (isFiniteNumber(value) && value >= 0)
const isColor = (value: unknown) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
const isId = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0
const isDocumentLabel = (value: unknown) => value === null || value === 'positive' || value === 'negative'
const zeroes = (): Counts => ({ predicted: 0, annotated: 0, correct: 0 })
const boundsError = 'Generated classifier geometry exceeds the representable canvas range.'

function isObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) return false
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

function validLayoutRow(value: unknown) {
  if (!isObject(value)) return false
  const { box, thinFraction, tallFraction } = value
  if (!Array.isArray(box) || box.length !== 4 || ![...box].every(isFiniteNumber)) return false
  const [x, y, width, height] = box
  return isPositive(width) && isPositive(height) && isFiniteNumber(x + width) && isFiniteNumber(y + height) &&
    isPositive(thinFraction) && isPositive(tallFraction) && thinFraction <= tallFraction && tallFraction <= 1
}

function validatePresentation(data: ClassifierPresentation) {
  if (!isObject(data) || !Array.isArray(data.frame) || data.frame.length !== 2 || ![...data.frame].every(isPositive)) {
    throw new Error('Canvas dimensions must be finite and positive.')
  }
  const { layout, style } = data
  if (!isObject(layout) || !labels.every(label => validLayoutRow(layout[label]))) {
    throw new Error('Provide valid positive and negative rectangles. Short and tall bar relative heights must satisfy 0 < short bar ≤ tall bar ≤ 1.')
  }
  if (!isObject(style) || ![
    style.background, style.positivePredicted, style.positiveAnnotated,
    style.negativePredicted, style.negativeAnnotated, style.unknownColor,
  ].every(isColor) || !isPositive(style.stateSize) ||
      (style.softness !== undefined && (!isFiniteNumber(style.softness) || style.softness < 0))) {
    throw new Error('Use six-digit hex colors, a finite positive marker size and a finite nonnegative blur radius.')
  }
}

function validateRecord(record: ClassifierRecord, options: ClassifierOptions) {
  if (!isObject(options) || (options.denominator !== 'prediction' && options.denominator !== 'collection')) {
    throw new Error('Select predictions per class or total documents as denominator.')
  }
  if (!isObject(record) || !isId(record.id) || !Array.isArray(record.documents)) {
    throw new Error('Raw record requires a valid ID and document list.')
  }
  const seen = new Set<string>()
  for (const document of record.documents) {
    if (!isObject(document) || !isId(document.id) || seen.has(document.id) ||
        !isDocumentLabel(document.annotation) || !isDocumentLabel(document.prediction)) {
      throw new Error('Raw document IDs must be unique and nonempty. Human and predicted labels must be positive, negative or null.')
    }
    seen.add(document.id)
  }
}

function fractionState({ predicted, annotated, correct }: Fractions) {
  if (predicted === null || annotated === null || correct === null) return 'unknown'
  return predicted === 0 && annotated === 0 && correct === 0 ? 'zero' : 'known'
}

function recordValues(record: ClassifierRecord, options: ClassifierOptions): InputValues {
  validateRecord(record, options)
  const counts = { positive: zeroes(), negative: zeroes() }
  for (const { annotation, prediction } of record.documents) {
    if (annotation !== null) counts[annotation].annotated++
    if (prediction !== null) {
      counts[prediction].predicted++
      if (annotation === prediction) counts[prediction].correct++
    }
  }

  const totalCount = record.documents.length
  function values(counts: Counts): RowValues {
    if (totalCount === 0) return { fractions: zeroes(), state: 'empty', counts }
    const denominator = options.denominator === 'collection' ? totalCount : counts.predicted
    if (denominator === 0) {
      return { fractions: { predicted: null, annotated: null, correct: null }, state: 'no-reference', counts }
    }
    const fractions = {
      predicted: counts.predicted / denominator,
      annotated: counts.annotated / denominator,
      correct: counts.correct / denominator,
    }
    return { fractions, state: fractionState(fractions), counts }
  }
  return { positive: values(counts.positive), negative: values(counts.negative), totalCount, recordId: record.id }
}

function proxyValues(value: unknown): RowValues {
  if (isObject(value)) {
    const { predicted, annotated, correct } = value
    if (isFraction(predicted) && isFraction(annotated) && isFraction(correct) &&
        (correct === null || ((predicted === null || correct <= predicted) && (annotated === null || correct <= annotated)))) {
      const fractions = { predicted, annotated, correct }
      return { fractions, state: fractionState(fractions), counts: null }
    }
  }
  throw new Error('Supply nonnegative finite ratios or null for both proxy rows. Correct fractions cannot exceed known predicted or annotated fractions.')
}

function inputValues(data: ClassifierData): InputValues {
  if (data.inputKind === 'record') {
    if (data.display !== null) throw new Error('Leave display proxies empty for raw inputs.')
    return recordValues(data.record, data.options)
  }
  if (data.inputKind !== 'display-proxy' || data.record !== null || data.options !== null || !isObject(data.display)) {
    throw new Error('Supply both positive and negative proxy fractions. Keep raw records and denominator options empty.')
  }
  return {
    positive: proxyValues(data.display.positive),
    negative: proxyValues(data.display.negative),
    totalCount: null,
    recordId: null,
  }
}

export function incrementalClassifierGeometry(data: ClassifierData) {
  validatePresentation(data)
  const values = inputValues(data)
  let left = 0, top = 0
  let [right, bottom] = data.frame
  function include(x: number, y: number, xEnd: number, yEnd: number) {
    if (![x, y, xEnd, yEnd].every(isFiniteNumber)) throw new Error(boundsError)
    left = Math.min(left, x)
    top = Math.min(top, y)
    right = Math.max(right, xEnd)
    bottom = Math.max(bottom, yEnd)
  }

  function geometry(label: ClassifierLabel): RowGeometry {
    const row = values[label]
    const { box: [x, y, width, height], thinFraction, tallFraction } = data.layout[label]
    function layer(fraction: number | null, heightFraction: number): Rect | null {
      if (fraction === null || fraction === 0) return null
      const layerWidth = width * fraction
      const layerHeight = height * heightFraction
      const layerY = label === 'positive' ? y + (height - layerHeight) : y
      if (!isPositive(layerWidth) || !isPositive(layerHeight)) throw new Error(boundsError)
      include(x, layerY, x + layerWidth, layerY + layerHeight)
      return { x, y: layerY, width: layerWidth, height: layerHeight }
    }

    let marker: Marker | null = null
    if (row.state === 'unknown' || row.state === 'no-reference') {
      const size = data.style.stateSize
      marker = { x: x + width / 2, y: y + height / 2, size, label: '?' }
      include(marker.x - size, marker.y - size, marker.x + size, marker.y + size)
    }
    return {
      ...row,
      predicted: layer(row.fractions.predicted, 1),
      annotated: layer(row.fractions.annotated, thinFraction),
      correct: layer(row.fractions.correct, tallFraction),
      marker,
    }
  }

  const rows = { positive: geometry('positive'), negative: geometry('negative') }
  const pad = Math.ceil(3 * (data.style.softness ?? 0))
  const background = { x: left - pad, y: top - pad, width: right - left + 2 * pad, height: bottom - top + 2 * pad }
  const bounds = [background.x, background.y, background.width, background.height]
  if (!bounds.every(isFiniteNumber)) throw new Error(boundsError)
  return { viewBox: bounds.join(' '), background, rows, totalCount: values.totalCount, recordId: values.recordId }
}

export function incrementalClassifierFromRecord(
  template: ClassifierPresentation,
  record: ClassifierRecord,
  options: ClassifierOptions,
): ClassifierRawData {
  validatePresentation(template)
  validateRecord(record, options)
  const { frame, layout, style } = template
  const { background, positivePredicted, positiveAnnotated, negativePredicted, negativeAnnotated, unknownColor, stateSize, softness } = style
  function copyRow({ box, thinFraction, tallFraction }: RowLayout): RowLayout {
    return { box: [...box], thinFraction, tallFraction }
  }
  const generated: ClassifierRawData = {
    inputKind: 'record',
    frame: [...frame],
    layout: { positive: copyRow(layout.positive), negative: copyRow(layout.negative) },
    style: {
      background, positivePredicted, positiveAnnotated, negativePredicted, negativeAnnotated, unknownColor, stateSize,
      ...(softness === undefined ? {} : { softness }),
    },
    record: {
      id: record.id,
      documents: record.documents.map(({ id, annotation, prediction }) => ({ id, annotation, prediction })),
    },
    options: { denominator: options.denominator },
    display: null,
  }
  incrementalClassifierGeometry(generated)
  return generated
}
