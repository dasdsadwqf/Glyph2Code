import { polar } from '../_shared/smartadp.ts';

type Triplet<T> = [T, T, T];
type ViewBox = [number, number, number, number];
type Role = 'summary' | 'flow';

export type ModalCellMode = 'embedded' | 'circles' | 'bars';

export interface ModalCellRecord {
  id: string;
  /** Twelve clockwise directions, three distance ranges and three travel modes. */
  flows: number[][][] | null;
}

export interface ModalCellOptions {
  maxTotal: number;
  areaPerTrip: number;
  lengthPerTrip: number;
  startAngle: number;
  circleRingRadius: number;
  detailBaseRadius: number;
  radialGap: number;
  barWidth: number;
  modeIds: Triplet<string>;
  modeColors: Triplet<string>;
  secondarySaturation: number;
  remainingColor: string;
}

interface ProxyCircle {
  id: string;
  cx: number;
  cy: number;
  r: number;
  fill: string;
  role: Role;
}

interface ProxyBar {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke: string;
  width: number;
  role: 'flow';
}

export interface ModalCellData {
  inputKind: 'display-proxy' | 'record';
  frame: [number, number];
  center: [number, number];
  mode: ModalCellMode;
  proxy: { circles: ProxyCircle[]; bars: ProxyBar[] } | null;
  record: ModalCellRecord | null;
  options: ModalCellOptions | null;
  /** Gaussian standard deviation in source viewBox units, used for display proxies only. */
  softness?: number;
}

interface MarkData {
  direction?: number;
  distance?: number;
  rank?: number;
  count?: number;
  modeId?: string;
}

interface ModalCellGeometry {
  viewBox: ViewBox;
  mode: ModalCellMode;
  softness: number;
  state: 'display-proxy' | 'unknown' | 'empty' | 'zero' | 'known';
  recordId: string | null;
  summary: { total: number | null; modeTotals: Triplet<number> | null };
  circles: (ProxyCircle & MarkData)[];
  bars: (ProxyBar & MarkData)[];
}

function requireValid(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`ModalCell ${message}`);
}

function objectValue(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function name(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function rgb(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value);
}

function checkFrame(data: ModalCellData) {
  requireValid(Array.isArray(data.frame) && data.frame.length === 2 &&
    Number.isFinite(data.frame[0]) && Number.isFinite(data.frame[1]) &&
    data.frame[0] > 0 && data.frame[1] > 0, 'Frame dimensions must be finite and positive');
  requireValid(Array.isArray(data.center) && data.center.length === 2 &&
    Number.isFinite(data.center[0]) && Number.isFinite(data.center[1]), 'Center coordinates must be finite');
}

function checkOptions(options: ModalCellOptions) {
  const {
    maxTotal, areaPerTrip, lengthPerTrip, startAngle, circleRingRadius, detailBaseRadius, radialGap, barWidth,
    modeIds, modeColors, secondarySaturation, remainingColor,
  } = options;
  requireValid(Number.isSafeInteger(maxTotal) && maxTotal > 0, 'maxTotal must be a positive safe integer');
  requireValid(Number.isFinite(areaPerTrip) && areaPerTrip / Math.PI > 0 &&
    Number.isFinite(maxTotal * areaPerTrip), 'areaPerTrip must be a finite positive area scale');
  requireValid(Number.isFinite(lengthPerTrip) && lengthPerTrip > 0 &&
    Number.isFinite(maxTotal * lengthPerTrip), 'lengthPerTrip must be a finite positive length scale');
  requireValid(Number.isFinite(startAngle), 'startAngle must be finite');
  requireValid([circleRingRadius, detailBaseRadius, radialGap].every(value => Number.isFinite(value) && value >= 0),
    'Layout radius and radial gap must be finite and nonnegative');
  requireValid(Number.isFinite(barWidth) && barWidth / 2 > 0, 'barWidth must be finite and positive');
  requireValid(Array.isArray(modeIds) && modeIds.length === 3 && name(modeIds[0]) && name(modeIds[1]) &&
    name(modeIds[2]) && new Set(modeIds).size === 3, 'Specify three unique nonempty modeIds');
  requireValid(Array.isArray(modeColors) && modeColors.length === 3 && rgb(modeColors[0]) && rgb(modeColors[1]) &&
    rgb(modeColors[2]) && rgb(remainingColor), 'Specify six-digit hexadecimal RGB colors');
  requireValid(Number.isFinite(secondarySaturation) && secondarySaturation >= 0 && secondarySaturation <= 1,
    'secondarySaturation must lie between 0 and 1');
}

function validCircleExtent({ cx, cy, r }: ProxyCircle) {
  const left = cx - r;
  const top = cy - r;
  const right = cx + r;
  const bottom = cy + r;
  return [left, top, right, bottom].every(Number.isFinite) && left < cx && top < cy && right > cx && bottom > cy;
}

function validBarExtent({ x1, y1, x2, y2, width }: ProxyBar) {
  const half = width / 2;
  const length = Math.hypot(x2 - x1, y2 - y1);
  return half > 0 && Number.isFinite(length) && length > 0 && [
    Math.min(x1, x2) - half, Math.min(y1, y2) - half, Math.max(x1, x2) + half, Math.max(y1, y2) + half,
  ].every(Number.isFinite);
}

function checkProxy(data: ModalCellData, model: ModalCellGeometry) {
  const { proxy, record, options, mode } = data;
  requireValid(record === null && options === null && objectValue(proxy) &&
    Array.isArray(proxy.circles) && Array.isArray(proxy.bars), 'Keep raw records and options unknown for display proxies');
  const ids = new Set<string>();
  for (const circle of proxy.circles) {
    requireValid(objectValue(circle) && name(circle.id) && !ids.has(circle.id) &&
      (circle.role === 'summary' || circle.role === 'flow' && mode !== 'bars') && rgb(circle.fill) &&
      Number.isFinite(circle.cx) && Number.isFinite(circle.cy) && Number.isFinite(circle.r) && validCircleExtent(circle),
    'Invalid proxy circle parameters');
    const { id, cx, cy, r, fill, role } = circle;
    ids.add(id);
    model.circles.push({ id, cx, cy, r, fill, role });
  }
  for (const bar of proxy.bars) {
    requireValid(mode === 'bars' && objectValue(bar) && name(bar.id) && !ids.has(bar.id) && bar.role === 'flow' &&
      rgb(bar.stroke) && [bar.x1, bar.y1, bar.x2, bar.y2, bar.width].every(Number.isFinite) && validBarExtent(bar),
    'Invalid proxy line parameters');
    const { id, x1, y1, x2, y2, stroke, width, role } = bar;
    ids.add(id);
    model.bars.push({ id, x1, y1, x2, y2, stroke, width, role });
  }
}

function safeSum(a: number, b: number) {
  const sum = a + b;
  requireValid(Number.isSafeInteger(sum), 'The sum of counts must be a safe integer');
  return sum;
}

function recordTotals(flows: number[][][]) {
  requireValid(Array.isArray(flows) && (flows.length === 0 || flows.length === 12), 'Count matrix must be empty or cover 12 directions');
  const modeTotals: Triplet<number> = [0, 0, 0];
  let total = 0;
  // Array iteration visits empty slots so partial data is rejected.
  for (const direction of flows) {
    requireValid(Array.isArray(direction) && direction.length === 3, 'Each direction requires counts for 3 distance bins');
    for (const distance of direction) {
      requireValid(Array.isArray(distance) && distance.length === 3, 'Each distance bin requires counts for 3 modes');
      for (const index of [0, 1, 2] as const) {
        const count = distance[index];
        requireValid(Number.isSafeInteger(count) && count >= 0, 'Counts must be nonnegative safe integers');
        modeTotals[index] = safeSum(modeTotals[index], count);
        total = safeSum(total, count);
      }
    }
  }
  return { total, modeTotals };
}

function radius(count: number, options: ModalCellOptions) {
  return Math.sqrt(count * options.areaPerTrip / Math.PI);
}

function dimColor(color: string, saturation: number) {
  const channels = [1, 3, 5].map(index => Number.parseInt(color.slice(index, index + 2), 16));
  // Blending toward the HSL lightness preserves the hue and lightness when scaling saturation.
  const gray = (Math.min(...channels) + Math.max(...channels)) / 2;
  return `#${channels.map(value => Math.round(gray + (value - gray) * saturation).toString(16).padStart(2, '0')).join('')}`;
}

function ranks(counts: number[]) {
  return counts.map((count, index) => ({ count, index })).sort((a, b) => b.count - a.count || a.index - b.index);
}

function addNestedCircles(
  model: ModalCellGeometry, id: string, cx: number, cy: number, counts: number[], options: ModalCellOptions,
  direction?: number,
) {
  const ranked = ranks(counts);
  let cumulative = counts.reduce((sum, count) => sum + count, 0);
  let previousRadius = Infinity;
  for (const [index, { count, index: modeIndex }] of ranked.entries()) {
    if (count === 0) break;
    const color = options.modeColors[modeIndex]!;
    const r = radius(cumulative, options);
    requireValid(r < previousRadius, 'Nested circle area difference exceeds numeric precision');
    const fill = index === 0 ? color : index === 1 ? dimColor(color, options.secondarySaturation) : options.remainingColor;
    model.circles.push({ id: `${id}-${index + 1}`, cx, cy, r, fill, role: direction === undefined ? 'summary' : 'flow',
      direction, rank: index + 1, count, modeId: options.modeIds[modeIndex] });
    previousRadius = r;
    cumulative -= count;
  }
}

function advance(radius: number, step: number) {
  const next = radius + step;
  requireValid(Number.isFinite(next) && (step === 0 || next > radius), 'Radial position exceeds numeric precision');
  return next;
}

function rawViewBox(data: ModalCellData, options: ModalCellOptions): ViewBox {
  const [cx, cy] = data.center;
  const maxRadius = radius(options.maxTotal, options);
  const gaps = options.radialGap * 2;
  // The sum of up to three square roots is bounded by sqrt(3) times the square root of their sum.
  const outer = data.mode === 'embedded' ? advance(options.circleRingRadius, maxRadius)
    : data.mode === 'circles' ? advance(advance(options.detailBaseRadius, 2 * Math.sqrt(3) * maxRadius), gaps)
    : advance(advance(advance(options.detailBaseRadius, options.maxTotal * options.lengthPerTrip), gaps), options.barWidth / 2);
  const extent = Math.max(maxRadius, outer);
  const left = Math.min(0, cx - extent);
  const top = Math.min(0, cy - extent);
  const right = Math.max(data.frame[0], cx + extent);
  const bottom = Math.max(data.frame[1], cy + extent);
  const width = right - left;
  const height = bottom - top;
  requireValid(Number.isFinite(width) && Number.isFinite(height) &&
    cx - extent < cx && cx + extent > cx && cy - extent < cy && cy + extent > cy,
  'Raw record frame exceeds numeric range');
  return [left, top, width, height];
}

function addDirection(
  model: ModalCellGeometry, center: ModalCellData['center'], ranges: number[][], direction: number,
  options: ModalCellOptions,
) {
  const id = `flow-${direction}`;
  // The shared polar helper measures clockwise from the right of the center.
  const angle = options.startAngle % 360 + direction * 30 - 90;
  if (model.mode === 'embedded') {
    const counts = [0, 1, 2].map(mode => ranges[0]![mode]! + ranges[1]![mode]! + ranges[2]![mode]!);
    const { x, y } = polar(...center, options.circleRingRadius, angle);
    addNestedCircles(model, id, x, y, counts, options, direction);
    return;
  }
  let edge = options.detailBaseRadius;
  for (const [distance, counts] of ranges.entries()) {
    if (distance > 0) edge = advance(edge, options.radialGap);
    const count = counts.reduce((sum, value) => sum + value, 0);
    if (count === 0) continue;
    const { index } = ranks(counts)[0]!;
    const color = options.modeColors[index]!;
    const mark = {
      id: `${id}-${distance}`, role: 'flow' as const, direction, distance, rank: 1, count, modeId: options.modeIds[index],
    };
    if (model.mode === 'circles') {
      const r = radius(count, options);
      const { x, y } = polar(...center, advance(edge, r), angle);
      model.circles.push({ ...mark, cx: x, cy: y, r, fill: color });
      edge = advance(edge, 2 * r);
    } else {
      const start = polar(...center, edge, angle);
      edge = advance(edge, count * options.lengthPerTrip);
      const end = polar(...center, edge, angle);
      requireValid(start.x !== end.x || start.y !== end.y, 'Segment length exceeds coordinate precision');
      model.bars.push({ ...mark, x1: start.x, y1: start.y, x2: end.x, y2: end.y, stroke: color, width: options.barWidth });
    }
  }
}

export function modalCellGeometry(data: ModalCellData): ModalCellGeometry {
  requireValid(data && (data.inputKind === 'display-proxy' || data.inputKind === 'record') &&
    (data.mode === 'embedded' || data.mode === 'circles' || data.mode === 'bars'), 'Invalid input type or mode');
  checkFrame(data);
  const { softness = 0 } = data;
  requireValid(Number.isFinite(softness) && softness >= 0 && softness <= 2, 'softness must lie between 0 and 2');
  const model: ModalCellGeometry = {
    viewBox: [0, 0, ...data.frame], mode: data.mode, softness: 0, state: 'unknown', recordId: null,
    summary: { total: null, modeTotals: null }, circles: [], bars: [],
  };
  if (data.inputKind === 'display-proxy') {
    checkProxy(data, model);
    model.softness = softness;
    model.state = 'display-proxy';
    return model;
  }

  const { record, options } = data;
  requireValid(record === null || objectValue(record) && name(record.id), 'Raw record must be an object with id or null');
  requireValid(options === null || objectValue(options), 'Raw options must be an object or null');
  if (options !== null) {
    checkOptions(options);
    model.viewBox = rawViewBox(data, options);
  }
  model.recordId = record?.id ?? null;
  if (record === null || record.flows === null) return model;
  requireValid(options !== null, 'Known counts need shared scale options');
  const totals = recordTotals(record.flows);
  requireValid(totals.total <= options.maxTotal, 'Total count exceeds maxTotal');
  model.summary = totals;
  model.state = record.flows.length === 0 ? 'empty' : totals.total === 0 ? 'zero' : 'known';
  if (totals.total === 0) return model;

  addNestedCircles(model, 'summary', ...data.center, totals.modeTotals, options);
  for (const [direction, ranges] of record.flows.entries()) addDirection(model, data.center, ranges, direction, options);
  requireValid(model.circles.every(validCircleExtent), 'Radius exceeds coordinate precision');
  return model;
}

/** Keep the shared frame and mode, and snapshot caller data without source evidence or measured marks. */
export function modalCellFromRecord(
  base: ModalCellData, record: ModalCellRecord | null, options: ModalCellOptions | null,
): ModalCellData {
  const data: ModalCellData = {
    inputKind: 'record', frame: base.frame, center: base.center, mode: base.mode, proxy: null, record, options,
  };
  modalCellGeometry(data);
  data.frame = [...data.frame];
  data.center = [...data.center];
  if (record !== null) {
    data.record = { id: record.id, flows: record.flows?.map(direction => direction.map(counts => [...counts])) ?? null };
  }
  if (options !== null) {
    const {
      maxTotal, areaPerTrip, lengthPerTrip, startAngle, circleRingRadius, detailBaseRadius, radialGap, barWidth,
      modeIds, modeColors, secondarySaturation, remainingColor,
    } = options;
    data.options = {
      maxTotal, areaPerTrip, lengthPerTrip, startAngle, circleRingRadius, detailBaseRadius, radialGap, barWidth,
      modeIds: [...modeIds], modeColors: [...modeColors], secondarySaturation, remainingColor,
    };
  }
  return data;
}
