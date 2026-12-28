type Pair = readonly [number, number];
export type SbssKernelNormalization = 'rank' | 'min-max';

export interface SbssKernelRecord {
  id?: string;
  innerRadiusKm: number;
  outerRadiusKm: number;
}

export interface SbssKernelOptions {
  frame: Pair;
  center?: Pair;
  pixelsPerKm: number;
  strokeWidth?: number;
}

export interface SbssKernelDisplay {
  sourceKey: string;
  normalization: SbssKernelNormalization;
  frame: Pair;
  center: Pair;
  nativePixelScale: Pair;
  innerRadiusNativePx: number;
  outerRadiusNativePx: number;
  innerStrokeWidthNativePx: number;
  outerStrokeWidthNativePx: number;
}

export interface SbssKernelRecordInput {
  inputKind: 'record';
  record: SbssKernelRecord | null;
  options: SbssKernelOptions;
}

export interface SbssKernelDisplayInput {
  inputKind: 'display-proxy';
  record: null;
  display: SbssKernelDisplay;
}

export type SbssKernelData = SbssKernelRecordInput | SbssKernelDisplayInput;
type State = 'observed' | 'ready' | 'unknown' | 'zero' | 'empty';

export interface SbssKernelGeometry {
  inputKind: SbssKernelData['inputKind'];
  state: State;
  viewBox: readonly [0, 0, number, number];
  center: Pair;
  scale: Pair;
  outer: number | null;
  inner: number | null;
  outerStroke: number;
  innerStroke: number;
  path: string;
  physical: Pair | null;
  recordId: string | null;
  sourceKey: string | null;
  normalization: SbssKernelNormalization | null;
}

const validPair = (v: unknown): v is Pair => Array.isArray(v) && v.length === 2 &&
  Number.isFinite(v[0]) && Number.isFinite(v[1]);
const nonnegative = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0;
const nonemptyId = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;

function layout(frame: Pair, preferredCenter?: Pair) {
  if (!validPair(frame) || frame.some(v => v <= 0)) throw Error('空间核视口须有正有限宽高。');
  const [w, h] = frame;
  const center = preferredCenter === undefined ? [w / 2, h / 2] as const : preferredCenter;
  if (!validPair(center) || center[0] < 0 || center[1] < 0 || center[0] > w || center[1] > h) {
    throw Error('空间核中心须在有限视口内。');
  }
  return { viewBox: [0, 0, w, h] as const, center: [center[0], center[1]] as const };
}

function circle(r: number) {
  return `M${r} 0A${r} ${r} 0 1 0 ${-r} 0A${r} ${r} 0 1 0 ${r} 0Z`;
}

function loaded(
  state: Pick<SbssKernelGeometry, 'inputKind' | 'state' | 'viewBox' | 'center' | 'scale' |
    'physical' | 'recordId' | 'sourceKey' | 'normalization'>,
  inner: number | null, outer: number | null, innerStroke: number, outerStroke: number,
): SbssKernelGeometry {
  const paint = state.state === 'observed' || state.state === 'ready';
  if (paint) {
    const [w, h] = state.viewBox.slice(2), [x, y] = state.center;
    const extent = Math.max(outer! + outerStroke / 2, inner! + innerStroke / 2);
    const hx = extent * state.scale[0], hy = extent * state.scale[1];
    if (![hx, hy].every(Number.isFinite) || hx > Math.min(x, w - x) || hy > Math.min(y, h - y)) {
      throw Error('空间核外界及描边须完整位于视口内。');
    }
  }
  const path = paint ? circle(outer!) + (inner! > 0 ? circle(inner!) : '') : '';
  return { ...state, inner, outer, innerStroke, outerStroke, path };
}

export function sbssKernelGeometry(data: SbssKernelData): SbssKernelGeometry {
  if (data?.inputKind === 'display-proxy') {
    const d = data.display;
    if (data.record !== null || !d || !nonemptyId(d.sourceKey) || !['rank', 'min-max'].includes(d.normalization)) {
      throw Error('来源展示须提供原窗和归一化面板标记。');
    }
    const { nativePixelScale, innerRadiusNativePx: inner, outerRadiusNativePx: outer,
      innerStrokeWidthNativePx, outerStrokeWidthNativePx } = d;
    if (!validPair(nativePixelScale) || nativePixelScale.some(v => v <= 0)) throw Error('原生像素比例尺须为正有限值。');
    if (!nonnegative(inner) || !nonnegative(outer) || outer <= inner) throw Error('来源显示内外半径无效。');
    if (!nonnegative(innerStrokeWidthNativePx) || !nonnegative(outerStrokeWidthNativePx) ||
        (inner === 0 && innerStrokeWidthNativePx !== 0)) throw Error('无孔圆盘不能有内描边，描边宽须为非负有限值。');
    return loaded({ inputKind: data.inputKind, state: 'observed', ...layout(d.frame, d.center),
      scale: [nativePixelScale[0], nativePixelScale[1]], sourceKey: d.sourceKey, normalization: d.normalization,
      physical: null, recordId: null }, inner, outer, innerStrokeWidthNativePx, outerStrokeWidthNativePx);
  }
  if (data?.inputKind !== 'record' || !data.options) throw Error('需要空间核记录或来源显示参数。');
  const { pixelsPerKm, strokeWidth = .7 } = data.options;
  if (!nonnegative(pixelsPerKm) || pixelsPerKm === 0) throw Error('每公里像素比例尺须为正有限值。');
  if (!nonnegative(strokeWidth)) throw Error('描边宽须为非负有限值。');
  const base = { inputKind: data.inputKind, ...layout(data.options.frame, data.options.center),
    scale: [1, 1] as const, sourceKey: null, normalization: null };
  const r = data.record;
  if (r === null) return loaded({ ...base, state: 'unknown', physical: null, recordId: null }, null, null, 0, 0);
  if (!r || (r.id !== undefined && !nonemptyId(r.id)) || !nonnegative(r.innerRadiusKm) ||
      !nonnegative(r.outerRadiusKm) || r.innerRadiusKm > r.outerRadiusKm) throw Error('公里半径须有限，且 0 ≤ 内半径 ≤ 外半径。');
  const inner = r.innerRadiusKm * pixelsPerKm, outer = r.outerRadiusKm * pixelsPerKm;
  if (![inner, outer].every(Number.isFinite) || (r.innerRadiusKm < r.outerRadiusKm && outer <= inner)) {
    throw Error('空间核半径超出可表达的视口范围。');
  }
  const state = r.outerRadiusKm === 0 ? 'zero' : r.innerRadiusKm === r.outerRadiusKm ? 'empty' : 'ready';
  return loaded({ ...base, state, physical: [r.innerRadiusKm, r.outerRadiusKm], recordId: r.id ?? null },
    inner, outer, inner > 0 ? strokeWidth : 0, strokeWidth);
}

export function sbssKernelFromRecord(record: SbssKernelRecord | null, options: SbssKernelOptions): SbssKernelRecordInput {
  return { inputKind: 'record', record: record === null ? null : {
    id: record.id, innerRadiusKm: record.innerRadiusKm, outerRadiusKm: record.outerRadiusKm,
  }, options };
}
