import {annularPath} from '../_shared/smartadp.ts';

type Point = readonly [number, number];
type FidelityLevel = 'high' | 'medium' | 'low';
type LabelLayout = {baseline?: Point; fontSize: number; anchor?: 'start' | 'middle'};
type Layout = {frame: Point; center: Point; outerRadius: number; innerRadius: number; background?: string};
type Palette = Record<FidelityLevel | 'unknown', string>;

export type RuleMatrixFidelityRecord = {
  id?: string;
  reading: {kind: 'ratio'; value: number} | {kind: 'counts'; agreements: number; covered: number} | null;
};

export type RuleMatrixFidelityOptions = Layout & {palette?: Partial<Palette>; label?: LabelLayout};
export type RuleMatrixFidelityDisplay = Layout & {
  inputKind: 'display-proxy';
  sourceKey: string;
  printedPercent: number;
  observedSweepDegrees: number;
  observedLevel: FidelityLevel;
  color: string;
  label: LabelLayout & {baseline: Point};
};

type RecordInput = {inputKind: 'record'; record: RuleMatrixFidelityRecord; options: RuleMatrixFidelityOptions};
export type RuleMatrixFidelityInput = RecordInput | RuleMatrixFidelityDisplay;
export type RuleMatrixFidelityGeometry = {
  inputKind: RuleMatrixFidelityInput['inputKind'];
  sourceKey: string | null;
  state: 'ready' | 'unknown' | 'no-coverage' | 'display-observed';
  ratio: number | null;
  coveredCount: number | null;
  agreementCount: number | null;
  printedPercent: number | null;
  sweepDegrees: number | null;
  level: FidelityLevel | null;
  label: {text: string; baseline: Point; fontSize: number; anchor: 'start' | 'middle'; color: string};
  arcPath: string;
  arcColor: string;
  viewBox: readonly [0, 0, number, number];
  background: string;
};

const LIMIT = 32768;
const DEFAULT_PALETTE: Palette = {high: '#5cba47', medium: '#e7b33d', low: '#c94b54', unknown: '#666666'};

function bounded(value: number, min: number, max: number, field: string): number {
  if (!Number.isFinite(value) || value < min || value > max) throw new Error(field + ' is outside its valid range');
  return value;
}

function point(value: Point, field: string): Point {
  if (!Array.isArray(value) || value.length !== 2) throw new Error(field + ' requires two coordinates');
  return [bounded(value[0], -LIMIT, LIMIT, field), bounded(value[1], -LIMIT, LIMIT, field)];
}

function color(value: string): string {
  if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) throw new Error('expected six-digit RGB color');
  return value;
}

function levelFor(ratio: number): FidelityLevel {
  if (ratio > .8) return 'high';
  return ratio < .5 ? 'low' : 'medium';
}

function backgroundShape(layout: Layout, sweep: number | null) {
  const [w, h] = point(layout.frame, 'frame');
  const viewBox = [0, 0, bounded(w, 1, LIMIT, 'frame width'), bounded(h, 1, LIMIT, 'frame height')] as const;
  const [cx, cy] = point(layout.center, 'arc center');
  const outer = bounded(layout.outerRadius, .01, LIMIT, 'outer radius');
  const inner = bounded(layout.innerRadius, .001, outer, 'inner radius');
  if (inner === outer) throw new Error('arc requires positive thickness');
  point([cx + outer, cy + outer], 'arc maximum extent');
  point([cx - outer, cy - outer], 'arc minimum extent');
  const background = color(layout.background ?? '#ffffff');
  const arc = (start: number, end: number) => annularPath(cx, cy, outer, inner, start, end);
  const arcPath = sweep === null || sweep === 0 ? '' :
    sweep === 360 ? arc(-90, 90) + ' ' + arc(90, 270) : arc(-90, -90 + sweep);
  return {viewBox, background, arcPath};
}

function labelShape(text: string, swatch: string, layout: LabelLayout, fallback: Point, anchor: 'start' | 'middle') {
  const size = bounded(layout.fontSize, .1, 4096, 'label size');
  const effectiveAnchor = layout.anchor ?? anchor;
  if (effectiveAnchor !== 'start' && effectiveAnchor !== 'middle') throw new Error('unknown label alignment');
  return {text, baseline: point(layout.baseline ?? fallback, 'label baseline'), fontSize: size, anchor: effectiveAnchor, color: swatch};
}

function observed(data: RuleMatrixFidelityDisplay): RuleMatrixFidelityGeometry {
  if (typeof data.sourceKey !== 'string' || !data.sourceKey.trim()) throw new Error('source key is required');
  const printedPercent = bounded(data.printedPercent, 0, 100, 'printed percent');
  if (!Number.isInteger(printedPercent)) throw new Error('printed percent must be an integer');
  const sweepDegrees = bounded(data.observedSweepDegrees, 0, 360, 'observed arc sweep');
  if (!['high', 'medium', 'low'].includes(data.observedLevel)) throw new Error('observed level is invalid');
  const arcColor = color(data.color);
  return {inputKind: 'display-proxy', sourceKey: data.sourceKey, state: 'display-observed', ratio: null,
    coveredCount: null, agreementCount: null, printedPercent, sweepDegrees, level: data.observedLevel,
    label: labelShape(String(printedPercent), arcColor, data.label, data.center, 'start'), arcColor,
    ...backgroundShape(data, sweepDegrees)};
}

function raw({record, options}: RecordInput): RuleMatrixFidelityGeometry {
  const {reading} = record;
  let ratio: number | null = null, coveredCount: number | null = null, agreementCount: number | null = null;
  let state: RuleMatrixFidelityGeometry['state'] = 'unknown';
  if (reading !== null) {
    if (reading.kind === 'ratio') {
      ratio = bounded(reading.value, 0, 1, 'fidelity ratio');
    } else if (reading.kind === 'counts') {
      const {agreements, covered} = reading;
      if (!Number.isSafeInteger(agreements) || !Number.isSafeInteger(covered) || agreements < 0 || covered < agreements) {
        throw new Error('counts require 0 ≤ agreements ≤ covered cases, using safe integers');
      }
      coveredCount = covered;
      agreementCount = agreements;
      if (covered > 0) ratio = agreements / covered;
    } else throw new Error('unknown fidelity reading kind');
    state = ratio === null ? 'no-coverage' : 'ready';
  }
  const printedPercent = ratio === null ? null : Math.round(100 * ratio);
  const sweepDegrees = ratio === null ? null : 360 * ratio;
  const level = ratio === null ? null : levelFor(ratio);
  const palette = {...DEFAULT_PALETTE, ...options.palette};
  Object.values(palette).forEach(color);
  const arcColor = palette[level ?? 'unknown'];
  const shape = backgroundShape(options, sweepDegrees);
  const choice = options.label ?? {fontSize: options.innerRadius * .98};
  const defaultBaseline = [options.center[0], options.center[1] + choice.fontSize * .35] as const;
  return {inputKind: 'record', sourceKey: null, state, ratio, coveredCount, agreementCount, printedPercent, sweepDegrees, level,
    label: labelShape(printedPercent === null ? '—' : String(printedPercent), arcColor, choice, defaultBaseline, 'middle'),
    arcColor, ...shape};
}

export function ruleMatrixFidelityGeometry(input: RuleMatrixFidelityInput): RuleMatrixFidelityGeometry {
  if (input?.inputKind === 'display-proxy') return observed(input);
  if (input?.inputKind === 'record') return raw(input);
  throw new Error('unknown fidelity input kind');
}

export function ruleMatrixFidelityFromRecord(record: RuleMatrixFidelityRecord, options: RuleMatrixFidelityOptions): RecordInput {
  const label = options.label;
  const input: RecordInput = {inputKind: 'record', record: {...record, reading: record.reading && {...record.reading}},
    options: {...options, frame: [...options.frame], center: [...options.center],
      palette: options.palette && {...options.palette}, label: label && {...label, baseline: label.baseline && [...label.baseline]}}};
  ruleMatrixFidelityGeometry(input);
  return input;
}
