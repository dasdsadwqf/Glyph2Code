import type { HyperKind } from './hypermooc.ts'
import { polar } from '../_shared/smartadp.ts'

type Pair = readonly [number, number]
type Box = readonly [number, number, number, number]
type Attributes = Record<string, string | number>
type Mark = {
  role: 'body' | 'motif'
  tag: 'circle' | 'rect' | 'polygon' | 'path'
  attrs: Attributes
}

export interface HyperMoocElementRecord {
  kind: HyperKind | null
}

export interface HyperMoocElementDisplay {
  kind: HyperKind
  frame: Pair
  box: Box
  fill: string
  motifColor: string
  clipped?: 'right'
}

type RecordData = {inputKind: 'record'; record: HyperMoocElementRecord | null; frame?: Pair}
export type HyperMoocElementData = RecordData | {
  inputKind: 'display-proxy'
  record: null
  display: HyperMoocElementDisplay
  sourceEvidence?: unknown
}

const sourceStyle: Record<HyperKind, {bounds: Pair; fill: string; label: string}> = {
  concept: {bounds: [89, 89], fill: '#3e9dbf', label: 'Concept'},
  figure: {bounds: [85, 85], fill: '#4e805f', label: 'Chart'},
  equation: {bounds: [112, 78], fill: '#c55c67', label: 'Formulas and code'},
  example: {bounds: [87, 78], fill: '#e7b767', label: 'Examples and quizzes'},
}

const defaultFrame: Pair = [112, 112]
const defaultMotif = '#f3ede1'
const validColor = (value: unknown) => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value)
const hasFields = (value: unknown, fields: readonly string[]): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value) &&
  Object.keys(value).every(key => fields.includes(key))
const numeric = (value: unknown, size: number): value is number[] =>
  Array.isArray(value) && value.length === size && Array.from(value).every(Number.isFinite)
const known = (value: unknown): value is HyperKind =>
  typeof value === 'string' && Object.hasOwn(sourceStyle, value)

function fail(message: string): never {
  throw new Error(`HyperMOOC ${message}`)
}

function checkFrame(frame: unknown): Pair {
  if (!numeric(frame, 2) || frame.some(length => length < 1 || length > 16384)) fail('Invalid canvas dimensions.')
  return [frame[0], frame[1]]
}

const body = (tag: Mark['tag'], attrs: Attributes): Mark => ({tag, attrs, role: 'body'})
const motif = (tag: Mark['tag'], attrs: Attributes): Mark => ({tag, attrs, role: 'motif'})
const stroked = (d: string, color: string, width: number) => motif('path', {
  d, fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
})

function roundedBody(points: string, fill: string, width: number) {
  return body('polygon', {points, fill, stroke: fill, 'stroke-width': width, 'stroke-linejoin': 'round'})
}

function arc(x: number, y: number, radius: number, start: number, end: number) {
  const a = polar(x, y, radius, start)
  const b = polar(x, y, radius, end)
  return `M ${a.x} ${a.y} A ${radius} ${radius} 0 ${end - start > 180 ? 1 : 0} 1 ${b.x} ${b.y}`
}

function marksOf(kind: HyperKind, fill: string, ivory: string): readonly Mark[] {
  switch (kind) {
    case 'concept':
      return [
        body('circle', {cx: 44.5, cy: 44.5, r: 44.45, fill}),
        motif('circle', {cx: 44.05, cy: 45.9, r: 10.2, fill: 'none', stroke: ivory, 'stroke-width': 4.8}),
        stroked(arc(44.05, 45.5, 24.75, -82.5, -8), ivory, 4.9),
        stroked(arc(44.05, 45.5, 24.75, 8, 262), ivory, 4.9),
      ]
    case 'figure':
      return [
        body('rect', {x: 0, y: 0, width: 85, height: 85, rx: 14.5, fill}),
        stroked('M 32 51.6 H 24 Q 22.6 51.6 22.6 49.6 V 22.6 Q 22.6 20.5 24.7 20.5 H 50.7 Q 53.3 20.5 53.3 22.7 V 36.8', ivory, 2.8),
        motif('circle', {cx: 29.5, cy: 27.2, r: 3.3, fill: ivory}),
        motif('polygon', {points: '26.2,45.4 30.3,39.6 35.7,45.4', fill: ivory}),
        motif('polygon', {points: '39.7,38.2 46.2,33 50.4,33 50.4,38.2', fill: ivory}),
        stroked('M 38.6 43.8 H 66.8 M 38.6 55 H 66.8', ivory, 3.6),
        stroked('M 38.2 65.9 H 67.8', ivory, 2.4),
      ]
    case 'equation':
      return [
        roundedBody('35,3.4 77,3.4 108.6,38.6 77,74.6 35,74.6 3.4,39.2', fill, 6.8),
        stroked('M 37.9 25.7 L 22.9 39.1 L 37.6 53.3', ivory, 4.6),
        stroked('M 58.9 16.2 L 48.5 61.8', ivory, 4.5),
        stroked('M 68.2 24.6 L 85.7 38.5 L 69.2 52.1', ivory, 4.7),
      ]
    case 'example':
      return [
        roundedBody('43.9,9.2 78.2,68.8 8.8,68.8', fill, 17.5),
        motif('path', {d: 'M 33.6 30.5 L 55.2 31.4 Q 58 31.9 56.1 35.4 L 36.1 34.8 L 36 46.5 L 49 46.1 Q 53.4 46.8 50.3 50.3 L 35.2 50.6 L 35 62 L 54.7 61.7 Q 57.6 62.3 55.6 65.4 H 32.8 Q 30.5 65.1 30.9 62.6 L 31.9 33.3 Q 32 31.8 33.6 30.5 Z', fill: ivory}),
      ]
  }
}

function placed(kind: HyperKind, frame: Pair, box: Box, fill: string, motifColor: string, state: 'display' | 'known') {
  const [x, y, width, height] = box
  const [nativeWidth, nativeHeight] = sourceStyle[kind].bounds
  return {
    frame, viewBox: `0 0 ${frame[0]} ${frame[1]}`, kind, state, label: sourceStyle[kind].label,
    transform: `translate(${x} ${y}) scale(${width / nativeWidth} ${height / nativeHeight})`,
    marks: marksOf(kind, fill, motifColor),
  }
}

export function hyperMoocElementGeometry(data: HyperMoocElementData) {
  if (hasFields(data, ['inputKind', 'record', 'frame']) && data.inputKind === 'record') {
    const frame = checkFrame(data.frame === undefined ? defaultFrame : data.frame)
    const record = data.record
    if (record !== null && (!hasFields(record, ['kind']) || record.kind !== null && !known(record.kind))) {
      fail('Specify a course element category or null.')
    }
    if (record?.kind === undefined || record.kind === null) {
      return {
        frame, viewBox: `0 0 ${frame[0]} ${frame[1]}`, kind: null,
        state: record === null ? 'empty' : 'unknown', label: record === null ? 'No course elements' : 'Unknown course element category',
        transform: '', marks: [] as readonly Mark[],
      }
    }
    const kind = record.kind
    const [nativeWidth, nativeHeight] = sourceStyle[kind].bounds
    const scale = .76 * Math.min(frame[0] / nativeWidth, frame[1] / nativeHeight)
    const width = nativeWidth * scale, height = nativeHeight * scale
    return placed(kind, frame, [(frame[0] - width) / 2, (frame[1] - height) / 2, width, height],
      sourceStyle[kind].fill, defaultMotif, 'known')
  }

  if (!hasFields(data, ['inputKind', 'record', 'display', 'sourceEvidence']) ||
      data.inputKind !== 'display-proxy' || data.record !== null ||
      !hasFields(data.display, ['kind', 'frame', 'box', 'fill', 'motifColor', 'clipped']) || !known(data.display.kind) ||
      !validColor(data.display.fill) || !validColor(data.display.motifColor)) {
    fail('Invalid source display parameters.')
  }
  const {kind, box, fill, motifColor, clipped} = data.display
  const frame = checkFrame(data.display.frame)
  if (!numeric(box, 4)) fail('Element bounds require four finite coordinates.')
  const [x, y, width, height] = box
  const clipsRight = x + width > frame[0]
  if (x < 0 || x >= frame[0] || y < 0 || width < 1 || width > frame[0] * 2 || height < 1 ||
      y + height > frame[1] || (clipped !== undefined && clipped !== 'right') ||
      clipsRight !== (clipped === 'right')) fail('Element bounds differ from the fixed source canvas.')
  return placed(kind, frame, [x, y, width, height], fill, motifColor, 'display')
}

export function hyperMoocElementWithRecord(template: HyperMoocElementData, record: HyperMoocElementRecord | null): RecordData {
  const frame = hyperMoocElementGeometry(template).frame
  const next: RecordData = {inputKind: 'record', frame, record}
  hyperMoocElementGeometry(next)
  return {...next, record: record === null ? null : {kind: record.kind}}
}
