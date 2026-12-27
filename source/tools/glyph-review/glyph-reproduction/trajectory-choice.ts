import type {TrajectoryChoicePrintProfile} from './trajectory-choice-print';

type Point = readonly [number, number];
type Bounds = readonly [number, number, number, number];
type Affine = readonly [number, number, number, number, number, number];

export type TrajectoryChoiceSample = {t: number; x: number; y: number};
export type TrajectoryChoiceRecord = {
  id?: string;
  samples: readonly TrajectoryChoiceSample[] | null;
  timeUnits?: string;
  spaceUnits?: string;
};
type StrokePaint = {
  stroke: string;
  strokeWidth: number;
  lineCap?: 'butt' | 'round' | 'square';
  background?: string;
  border?: {bounds: Bounds; stroke: string; width: number};
};

export type TrajectoryChoiceOptions = {
  frame: Point;
  transform?: Affine;
  interpolation?: 'linear' | 'smooth';
  paint: StrokePaint & {headLength: number; headWidth: number};
};

type RecordInput = {inputKind: 'record'; record: TrajectoryChoiceRecord; options: TrajectoryChoiceOptions};
export type TrajectoryChoiceDisplay = {
  inputKind: 'display-proxy';
  sourceKey: string;
  frame: Point;
  shaftKnots: readonly Point[];
  head: {tip: Point; direction: Point; length: number; width: number};
  paint: StrokePaint;
  printProfile?: TrajectoryChoicePrintProfile;
};

export type TrajectoryChoiceInput = RecordInput | TrajectoryChoiceDisplay;

export type TrajectoryChoiceGeometry = {
  inputKind: TrajectoryChoiceInput['inputKind'];
  state: 'empty' | 'unknown' | 'stationary' | 'display-observed' | 'ready';
  sourceKey: string | null;
  duration: number | null;
  timeUnits: string | null;
  spaceUnits: string | null;
  positions: Point[];
  terminalTangent: Point | null;
  headTip: Point | null;
  headPath: string | null;
  shaftPath: string | null;
  stationaryAt: Point | null;
  viewBox: readonly [0, 0, number, number];
  paint: Required<Omit<StrokePaint, 'border'>> & {border: StrokePaint['border'] | null};
};

const COORDINATE_LIMIT = 32768;
const IDENTITY: Affine = [1, 0, 0, 1, 0, 0];
const NO_GEOMETRY = {terminalTangent: null, headTip: null, headPath: null, shaftPath: null, stationaryAt: null};

function finite(value: number, name: string): number {
  if (!Number.isFinite(value)) throw new Error(name + ' must be finite');
  return value;
}

function dimension(value: number, name: string): number {
  if (!Number.isFinite(value) || value <= 0 || value > COORDINATE_LIMIT) throw new Error(name + ' is outside its display range');
  return value;
}

function tuple(value: unknown, length: number, name: string): number[] {
  if (!Array.isArray(value) || value.length !== length || !Array.from(value).every(Number.isFinite)) {
    throw new Error(name + ' requires ' + length + ' finite coordinates');
  }
  return [...value];
}

function displayPoint(value: Point, name: string): Point {
  const p = tuple(value, 2, name) as unknown as Point;
  if (p.some(coord => Math.abs(coord) > COORDINATE_LIMIT)) throw new Error(name + ' exceeds the SVG display range');
  return p;
}

function vectorUnit([x, y]: Point, name: string): Point {
  const maxAbs = Math.max(Math.abs(x), Math.abs(y));
  if (maxAbs === 0) throw new Error(name + ' must be nonzero');
  const d = Math.hypot(x / maxAbs, y / maxAbs);
  return [(x / maxAbs) / d, (y / maxAbs) / d];
}

function cssColor(value: string, name: string): string {
  if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) throw new Error(name + ' must be a six-digit RGB color');
  return value;
}

function readPaint(paint: StrokePaint): TrajectoryChoiceGeometry['paint'] {
  const lineCap = paint.lineCap ?? 'butt';
  if (!['butt', 'round', 'square'].includes(lineCap)) throw new Error('unknown stroke cap');
  let border = null;
  if (paint.border) {
    const bounds = tuple(paint.border.bounds, 4, 'border bounds') as unknown as Bounds;
    const [x, y, width, height] = bounds;
    displayPoint([x, y], 'border start');
    displayPoint([x + width, y + height], 'border end');
    dimension(width, 'border width');
    dimension(height, 'border height');
    border = {bounds, stroke: cssColor(paint.border.stroke, 'border color'), width: dimension(paint.border.width, 'border stroke width')};
  }
  return {stroke: cssColor(paint.stroke, 'stroke color'), strokeWidth: dimension(paint.strokeWidth, 'stroke width'),
    background: cssColor(paint.background ?? '#ffffff', 'background color'), lineCap, border};
}

function viewBoxFor(value: Point): TrajectoryChoiceGeometry['viewBox'] {
  const [w, h] = displayPoint(value, 'view frame');
  return [0, 0, dimension(w, 'frame width'), dimension(h, 'frame height')];
}

const offset = ([a, b]: Point, [c, d]: Point, t: number): Point => [a + c * t, b + d * t];
const subtract = ([a, b]: Point, [c, d]: Point): Point => [a - c, b - d];
const same = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];
const distance = (a: Point, b: Point) => Math.hypot(...subtract(a, b));

function coords(point: Point): string {
  return displayPoint(point, 'path coordinate').map(value => value.toFixed(5)).join(' ');
}

function shaftPath(points: readonly Point[], smooth: boolean): string {
  let path = 'M ' + coords(points[0]!);
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!, b = points[i]!;
    if (smooth && points.length > 2) {
      const prev = points[Math.max(0, i - 2)]!, next = points[Math.min(points.length - 1, i + 1)]!;
      const first = offset(a, subtract(b, prev), 1 / 6);
      const second = offset(b, subtract(next, a), -1 / 6);
      path += ' C ' + [first, second, b].map(coords).join(' ');
    } else path += ' L ' + coords(b);
  }
  return path;
}

function arrowhead(tip: Point, unit: Point, length: number, width: number) {
  const base = offset(tip, unit, -length);
  const side: Point = [-unit[1], unit[0]];
  const points = [tip, offset(base, side, -width / 2), offset(base, side, width / 2)];
  return {base, d: 'M ' + points.map(coords).join(' L ') + ' Z'};
}

function sourceGeometry(data: TrajectoryChoiceDisplay): TrajectoryChoiceGeometry {
  if (typeof data.sourceKey !== 'string' || !data.sourceKey.trim()) throw new Error('source key is required');
  if (data.printProfile && (data.printProfile.sourceKey !== data.sourceKey || !same(data.printProfile.frame, data.frame))) {
    throw new Error('print profile must match the source key and display frame');
  }
  if (!Array.isArray(data.shaftKnots) || data.shaftKnots.length < 2 || data.shaftKnots.length > 128) {
    throw new Error('observed shaft requires two to 128 points');
  }
  const points = data.shaftKnots.map(p => displayPoint(p, 'observed shaft'));
  const {head} = data;
  const headTip = displayPoint(head.tip, 'observed arrow tip');
  const terminalTangent = vectorUnit(displayPoint(head.direction, 'observed head tangent'), 'observed head tangent');
  const arrow = arrowhead(headTip, terminalTangent, dimension(head.length, 'observed head length'),
    dimension(head.width, 'observed head width'));
  return {
    inputKind: 'display-proxy', sourceKey: data.sourceKey, state: 'display-observed', duration: null, timeUnits: null,
    spaceUnits: null, positions: points, terminalTangent, headTip, headPath: arrow.d, shaftPath: shaftPath(points, true),
    stationaryAt: null, viewBox: viewBoxFor(data.frame), paint: readPaint(data.paint),
  };
}

function rawSamples(samples: TrajectoryChoiceRecord['samples']): TrajectoryChoiceSample[] | null {
  if (samples === null) return null;
  if (!Array.isArray(samples) || samples.length > 4096) throw new Error('samples must be an array of at most 4096 records');
  let previous = -Infinity;
  return Array.from(samples, sample => {
    const t = finite(sample.t, 'sample time');
    if (t <= previous) throw new Error('sample times must strictly increase');
    previous = t;
    return {t, x: finite(sample.x, 'sample x'), y: finite(sample.y, 'sample y')};
  });
}

function optionalUnits(value: string | undefined): string | null {
  if (value === undefined) return null;
  if (typeof value !== 'string' || !value.trim() || value.length > 32) throw new Error('units must be a short string');
  return value;
}

function rawGeometry(data: RecordInput): TrajectoryChoiceGeometry {
  const {record, options} = data;
  const [a, b, c, d, tx, ty] = tuple(options.transform ?? IDENTITY, 6, 'affine transform') as unknown as Affine;
  const determinant = a * d - b * c;
  if (!Number.isFinite(determinant) || determinant === 0) throw new Error('affine transform must be invertible');
  const interpretation = options.interpolation ?? 'linear';
  if (interpretation !== 'linear' && interpretation !== 'smooth') throw new Error('unrecognized interpolation');
  const samples = rawSamples(record.samples);
  const positions = samples?.map(({x, y}) => displayPoint([a * x + c * y + tx, b * x + d * y + ty], 'projected sample')) ?? [];
  const elapsed = samples?.length ? finite(samples.at(-1)!.t - samples[0]!.t, 'duration') : null;
  const headLength = dimension(options.paint.headLength, 'head length');
  const headWidth = dimension(options.paint.headWidth, 'head width');
  const model: TrajectoryChoiceGeometry = {
    inputKind: 'record', sourceKey: null, state: 'ready', duration: elapsed, timeUnits: optionalUnits(record.timeUnits),
    spaceUnits: optionalUnits(record.spaceUnits), positions, ...NO_GEOMETRY, viewBox: viewBoxFor(options.frame),
    paint: readPaint(options.paint),
  };
  if (!positions.length) {
    model.state = samples === null ? 'unknown' : 'empty';
    return model;
  }
  const points = positions.filter((point, i) => i === 0 || !same(point, positions[i - 1]!));
  if (points.length === 1) {
    model.state = 'stationary';
    model.stationaryAt = points[0]!;
    return model;
  }
  const tip = points.at(-1)!, previous = points.at(-2)!;
  const unit = vectorUnit(subtract(tip, previous), 'terminal tangent');
  const total = points.slice(1).reduce((sum, p, i) => sum + distance(p, points[i]!), 0);
  const len = Math.min(total * .72, headLength);
  const arrow = arrowhead(tip, unit, len, headWidth * len / headLength);
  let end = points.length - 1, hidden = 0;
  while (end > 1 && hidden + distance(points[end]!, points[end - 1]!) <= len) {
    hidden += distance(points[end]!, points[end - 1]!);
    end--;
  }
  const visible = [...points.slice(0, end), arrow.base];
  return {...model, terminalTangent: unit, headTip: tip, headPath: arrow.d,
    shaftPath: shaftPath(visible, interpretation === 'smooth')};
}

export function trajectoryChoiceGeometry(input: TrajectoryChoiceInput): TrajectoryChoiceGeometry {
  if (input?.inputKind === 'display-proxy') return sourceGeometry(input);
  if (input?.inputKind === 'record') return rawGeometry(input);
  throw new Error('unknown trajectory input kind');
}

export function trajectoryChoiceFromRecord(record: TrajectoryChoiceRecord, options: TrajectoryChoiceOptions): RecordInput {
  const border = options.paint.border;
  const input: RecordInput = {inputKind: 'record', record: {...record, samples: rawSamples(record.samples)},
    options: {...options, frame: [...options.frame], transform: options.transform && [...options.transform],
      paint: {...options.paint, border: border && {...border, bounds: [...border.bounds]}}}};
  trajectoryChoiceGeometry(input);
  return input;
}
