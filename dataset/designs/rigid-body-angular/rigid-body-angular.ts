import {tensorCamera} from '../_shared/general-tensor-3d.ts';
import type {Vec3} from '../_shared/tensor.ts';

type Point = readonly [number, number];
type Quantity = 'angular-velocity' | 'angular-acceleration' | 'torque';
type Sense = 'positive' | 'negative';
type Paint = {stroke: string; wireWidth: number; outlineWidth: number; guideWidth?: number; background?: string};

export type RigidBodyAngularRecord = {
  origin: Vec3;
  axis: Vec3 | null;
  signedValue: number | null;
  quantity: Quantity;
  units: string;
};

type AngularStyle =
  | {kind: 'sector'; radius: number; maxSweepDeg: number; startAngleDeg?: number; minOpacity?: number; maxOpacity?: number}
  | {kind: 'conical-spiral'; radius: number; maxTwistDeg: number; maxHeight: number; arms: number;
    phaseDeg?: number; showRim?: boolean};

export type RigidBodyAngularOptions = {
  camera: {frame: Point; center: Point; anglesDeg: Vec3; scale: number};
  maxAbsValue: number;
  paint: Paint;
  style: AngularStyle;
};

export type RigidBodyAngularAnnotation =
  | {kind: 'guide'; from: Point; to: Point}
  | {kind: 'dimension'; from: Point; to: Point; headLength?: number; headWidth?: number; headInset?: number}
  | {kind: 'text'; text: string; baseline: Point; fontSize: number; rotationDeg?: number};

type MeasuredShape =
  | {kind: 'spiral-side'; tip: Point; baseCenter: Point; radius: number; armOffsets: readonly number[]; bow: number}
  | {kind: 'spiral-top'; center: Point; radius: number;
    arms: readonly {rimAngleDeg: number; bendDegrees: Vec3; radiusRatio?: number}[]};

export type RigidBodyAngularDisplay = {
  inputKind: 'display-proxy';
  frame: Point;
  sourceKey: string;
  paint: Paint;
  shape: MeasuredShape;
  annotations?: readonly RigidBodyAngularAnnotation[];
};

type RecordInput = {inputKind: 'record'; record: RigidBodyAngularRecord; options: RigidBodyAngularOptions};
export type RigidBodyAngularInput = RigidBodyAngularDisplay | RecordInput;

type Mark = {role: 'sector-fan' | 'sector-edge' | 'cone-outline' | 'spiral-rim' | 'spiral-arm';
  d: string; opacity?: number};
type RenderAnnotation = {kind: 'guide' | 'dimension'; d: string; heads?: string} |
  {kind: 'text'; text: string; baseline: Point; fontSize: number; rotationDeg: number};

export type RigidBodyAngularGeometry = {
  inputKind: RigidBodyAngularInput['inputKind'];
  variant: AngularStyle['kind'] | MeasuredShape['kind'];
  viewBox: readonly [0, 0, number, number];
  state: 'unknown' | 'zero' | 'edge-on' | 'ready' | 'display-observed';
  sourceKey: string | null;
  axis: Vec3 | null;
  magnitude: number | null;
  quantity: Quantity | null;
  units: string | null;
  sense: Sense | null;
  signedSweepDegrees: number | null;
  signedTwistDegrees: number | null;
  encodedHeight: number | null;
  clamped: boolean;
  marks: Mark[];
  annotations: RenderAnnotation[];
  paint: Required<Paint>;
};

const QUANTITIES: readonly Quantity[] = ['angular-velocity', 'angular-acceleration', 'torque'];
const LIMIT = 32768;
const TAU = Math.PI * 2;
const RAD = Math.PI / 180;
const CROSS_SECTIONS = 96;
const EMPTY_ENCODING = {signedSweepDegrees: null, signedTwistDegrees: null, encodedHeight: null};

function finite(value: number, field: string): number {
  if (!Number.isFinite(value)) throw new Error(field + ' must be finite');
  return value;
}

function bounded(value: number, low: number, high: number, field: string): number {
  if (!Number.isFinite(value) || value < low || value > high) throw new Error(field + ' is outside its display range');
  return value;
}

function tuple(value: unknown, count: number, field: string): number[] {
  if (!Array.isArray(value) || value.length !== count || Array.from(value).some(n => !Number.isFinite(n))) {
    throw new Error(field + ' requires ' + count + ' finite coordinates');
  }
  return [...value];
}

function point(value: Point, field: string): Point {
  return tuple(value, 2, field).map(n => bounded(n, -LIMIT, LIMIT, field)) as unknown as Point;
}

function vector(value: Vec3, field: string): Vec3 {
  return tuple(value, 3, field) as unknown as Vec3;
}

function frame(value: Point): RigidBodyAngularGeometry['viewBox'] {
  const [width, height] = point(value, 'frame');
  if (width < 1 || height < 1) throw new Error('frame width and height must be positive');
  return [0, 0, width, height];
}

function rgb(value: string, field: string): string {
  if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) throw new Error(field + ' must be a six-digit RGB color');
  return value;
}

function readPaint(paint: Paint): Required<Paint> {
  const wireWidth = bounded(paint.wireWidth, .05, 64, 'wire width');
  return {
    wireWidth, stroke: rgb(paint.stroke, 'stroke'), background: rgb(paint.background ?? '#ffffff', 'background'),
    outlineWidth: bounded(paint.outlineWidth, .05, 64, 'outline width'),
    guideWidth: bounded(paint.guideWidth ?? wireWidth / 2, .025, 64, 'guide width'),
  };
}

const plus = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const times = (v: Vec3, n: number): Vec3 => [v[0] * n, v[1] * n, v[2] * n];
const cross = (a: Vec3, b: Vec3): Vec3 =>
  [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function direction(value: Vec3, field: string): Vec3 {
  const source = vector(value, field);
  const largest = Math.max(...source.map(Math.abs));
  if (!largest) throw new Error(field + ' must be nonzero');
  const unitScale: Vec3 = [source[0] / largest, source[1] / largest, source[2] / largest];
  return times(unitScale, 1 / Math.hypot(...unitScale));
}

function coords(value: Point): string {
  const [x, y] = point(value, 'projected coordinates');
  return x.toFixed(5) + ' ' + y.toFixed(5);
}

function polyline(points: readonly Point[], closed = false): string {
  return 'M ' + points.map(coords).join(' L ') + (closed ? ' Z' : '');
}

function pathWithSamples(sample: (t: number) => Point, count = CROSS_SECTIONS): string {
  return polyline(Array.from({length: count + 1}, (_, i) => sample(i / count)));
}

function circle(center: Point, radius: number) {
  const [x, y] = center;
  const a = coords([x + radius, y]), b = coords([x - radius, y]);
  return 'M ' + a + ' A ' + radius + ' ' + radius + ' 0 1 1 ' + b +
    ' A ' + radius + ' ' + radius + ' 0 1 1 ' + a + ' Z';
}

function annotationsFor(values: readonly RigidBodyAngularAnnotation[] | undefined): RenderAnnotation[] {
  if (values === undefined) return [];
  if (!Array.isArray(values) || values.length > 30) throw new Error('source annotations must be a bounded array');
  return values.map(source => {
    if (source.kind === 'text') {
      if (typeof source.text !== 'string' || !source.text.trim() || source.text.length > 100) {
        throw new Error('annotation text is invalid');
      }
      return {kind: 'text', text: source.text, baseline: point(source.baseline, 'annotation baseline'),
        fontSize: bounded(source.fontSize, .1, 100, 'annotation text size'),
        rotationDeg: finite(source.rotationDeg ?? 0, 'annotation rotation') % 360};
    }
    if (source.kind !== 'dimension' && source.kind !== 'guide') throw new Error('unknown annotation role');
    const from = point(source.from, 'guide start'), to = point(source.to, 'guide end');
    const d = polyline([from, to]);
    if (source.kind === 'guide') return {kind: 'guide', d};
    const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const length = bounded(source.headLength ?? 9, .05, 28, 'dimension arrow length');
    const width = bounded(source.headWidth ?? 4.5, .05, 28, 'dimension arrow width');
    const inset = bounded(source.headInset ?? 0, 0, 12, 'dimension arrow inset');
    if (len < (length + inset) * 2) throw new Error('dimension line is shorter than its arrow tips');
    const ux = (to[0] - from[0]) / len, uy = (to[1] - from[1]) / len;
    const head = ([x, y]: Point, sign: number) => {
      const offset = (forward: number, across: number): Point =>
        [x + sign * ux * (forward + inset) - uy * across, y + sign * uy * (forward + inset) + ux * across];
      return polyline([offset(0, 0), offset(length, width / 2), offset(length * .78, 0), offset(length, -width / 2)], true);
    };
    return {kind: 'dimension', d, heads: head(from, 1) + ' ' + head(to, -1)};
  });
}

function observedGeometry(input: RigidBodyAngularDisplay): RigidBodyAngularGeometry {
  if (typeof input.sourceKey !== 'string' || !input.sourceKey.trim()) throw new Error('source key is required');
  const viewBox = frame(input.frame);
  const paint = readPaint(input.paint);
  const {shape} = input;
  const radius = bounded(shape.radius, .01, LIMIT, 'observed radius');
  const marks: Mark[] = [];
  if (shape.kind === 'spiral-side') {
    const tip = point(shape.tip, 'observed cone tip'), base = point(shape.baseCenter, 'observed base center');
    const dx = base[0] - tip[0], dy = base[1] - tip[1], height = Math.hypot(dx, dy);
    if (height < .01) throw new Error('observed cone height is zero');
    const at = (t: number, fraction: number): Point =>
      [tip[0] + dx * t + dy / height * radius * fraction, tip[1] + dy * t - dx / height * radius * fraction];
    const bow = bounded(shape.bow, -2, 2, 'observed arm bow');
    if (!Array.isArray(shape.armOffsets) || !shape.armOffsets.length || shape.armOffsets.length > 16) {
      throw new Error('observed side arms require one to sixteen offsets');
    }
    for (const value of shape.armOffsets) {
      const arm = bounded(value, -1, 1, 'observed base offset');
      const d = pathWithSamples(t => at(t, arm * t + bow * t * (1 - t)));
      marks.push({role: 'spiral-arm', d});
    }
    marks.push({role: 'cone-outline', d: polyline([at(1, -1), tip, at(1, 1)], true)});
  } else if (shape.kind === 'spiral-top') {
    const center = point(shape.center, 'observed cone center');
    if (!Array.isArray(shape.arms) || !shape.arms.length || shape.arms.length > 16) {
      throw new Error('observed top arms require one to sixteen angular profiles');
    }
    marks.push({role: 'spiral-rim', d: circle(center, radius)});
    for (const arm of shape.arms) {
      const phase = finite(arm.rimAngleDeg, 'observed rim angle') % 360;
      const bends = vector(arm.bendDegrees, 'observed angle curve');
      for (const angle of bends) bounded(angle, -720, 720, 'observed bend');
      const edge = radius * bounded(arm.radiusRatio ?? 1, .9, 1.1, 'observed arm radius ratio');
      const d = pathWithSamples(t => {
        const angle = (phase + (1 - t) * (bends[0] + bends[1] * t + bends[2] * t * t)) * RAD;
        return [center[0] + edge * t * Math.cos(angle), center[1] + edge * t * Math.sin(angle)];
      });
      marks.push({role: 'spiral-arm', d});
    }
  } else {
    throw new Error('unknown observation shape');
  }
  return {inputKind: input.inputKind, viewBox, variant: shape.kind, state: 'display-observed', sourceKey: input.sourceKey,
    axis: null, magnitude: null, quantity: null, units: null, sense: null, ...EMPTY_ENCODING, clamped: false,
    marks, annotations: annotationsFor(input.annotations), paint};
}

function styleFor(style: AngularStyle): AngularStyle {
  const radius = bounded(style.radius, .001, LIMIT, 'style radius');
  if (style.kind === 'sector') {
    const sweep = bounded(style.maxSweepDeg, .001, 360, 'maximum sweep');
    const startAngleDeg = finite(style.startAngleDeg ?? 0, 'sector start angle') % 360;
    const minOpacity = bounded(style.minOpacity ?? .1, 0, 1, 'minimum opacity');
    const maxOpacity = bounded(style.maxOpacity ?? .9, 0, 1, 'maximum opacity');
    if (minOpacity > maxOpacity || maxOpacity === 0) throw new Error('opacity must increase from minimum to a visible maximum');
    return {kind: style.kind, radius, maxSweepDeg: sweep, startAngleDeg, minOpacity, maxOpacity};
  }
  if (style.kind !== 'conical-spiral') throw new Error('unknown angular style');
  if (!Number.isInteger(style.arms) || style.arms < 1 || style.arms > 16) throw new Error('spiral needs one to sixteen arms');
  if (style.showRim !== undefined && typeof style.showRim !== 'boolean') throw new Error('showRim must be boolean');
  return {kind: style.kind, radius, maxTwistDeg: bounded(style.maxTwistDeg, .001, 720, 'maximum twist'),
    maxHeight: bounded(style.maxHeight, .001, LIMIT, 'maximum height'), arms: style.arms,
    phaseDeg: finite(style.phaseDeg ?? 0, 'spiral phase') % 360, showRim: style.showRim ?? false};
}

function rawGeometry({record, options}: RecordInput): RigidBodyAngularGeometry {
  if (!QUANTITIES.includes(record.quantity)) throw new Error('angular quantity is invalid');
  if (typeof record.units !== 'string' || !record.units.trim() || record.units.length > 32) throw new Error('angular units are required');
  const origin = vector(record.origin, 'origin');
  const axis = record.axis === null ? null : direction(record.axis, 'rotation axis');
  const value = record.signedValue === null ? null : finite(record.signedValue, 'signed value');
  const magnitude = value === null ? null : Math.abs(value);
  const sense = !value ? null : value > 0 ? 'positive' : 'negative';
  const maximum = finite(options.maxAbsValue, 'maximum angular value');
  if (maximum <= 0) throw new Error('maximum angular value must be positive');
  const {camera} = options;
  const viewBox = frame(camera.frame);
  const center = point(camera.center, 'camera center');
  const scale = bounded(camera.scale, .00001, LIMIT, 'camera scale');
  const rotate = tensorCamera(...vector(camera.anglesDeg, 'camera angles').map(angle => angle % 360) as unknown as Vec3);
  const style = styleFor(options.style);
  const paint = readPaint(options.paint);
  const ratio = magnitude === null ? 0 : Math.min(1, magnitude / maximum);
  const result: RigidBodyAngularGeometry = {
    inputKind: 'record', variant: style.kind, viewBox, state: 'ready', axis, magnitude, sense, sourceKey: null,
    quantity: record.quantity, units: record.units, ...EMPTY_ENCODING, clamped: (magnitude ?? 0) > maximum,
    marks: [], annotations: [], paint,
  };
  if (!axis || value === null || !value) {
    result.state = value === 0 ? 'zero' : 'unknown';
    return result;
  }
  const unitX = direction(cross(Math.abs(axis[2]) < .9 ? [0, 0, 1] : [0, 1, 0], axis), 'sector reference');
  const unitY = cross(axis, unitX);
  const project = (offset: Vec3): Point => {
    const [x, y] = rotate(plus(origin, offset));
    return [center[0] + scale * x, center[1] - scale * y];
  };
  const spin = Math.sign(value);
  const onCircle = (angle: number, radius: number): Vec3 =>
    plus(times(unitX, radius * Math.cos(angle)), times(unitY, radius * Math.sin(angle)));
  if (style.kind === 'sector') {
    const signedSweepDegrees = spin * style.maxSweepDeg * ratio;
    const centerMark = project([0, 0, 0]), start = style.startAngleDeg! * RAD;
    const end = signedSweepDegrees * RAD;
    const rim = (t: number) => project(onCircle(start + end * t, style.radius));
    result.signedSweepDegrees = signedSweepDegrees;
    if (Math.abs(rotate(axis)[2]) < 1e-8) {
      result.state = 'edge-on';
      result.marks.push({role: 'sector-edge', d: polyline([centerMark, rim(0)]) + ' ' + pathWithSamples(rim),
        opacity: style.maxOpacity});
      return result;
    }
    const steps = Math.max(2, Math.ceil(Math.abs(signedSweepDegrees) * 1.15));
    for (let i = 0; i < steps; i++) {
      const opacity = i === steps - 1 ? style.maxOpacity! :
        style.minOpacity! + (style.maxOpacity! - style.minOpacity!) * i / (steps - 1);
      result.marks.push({role: 'sector-fan', d: polyline([centerMark, rim(i / steps), rim((i + 1) / steps)], true), opacity});
    }
    return result;
  }
  const height = style.maxHeight * ratio, twist = spin * style.maxTwistDeg * ratio;
  result.signedTwistDegrees = twist;
  result.encodedHeight = height;
  if (style.showRim) result.marks.push({role: 'spiral-rim', d: pathWithSamples(t => project(onCircle(t * TAU, style.radius)))});
  for (let i = 0; i < style.arms; i++) {
    const phase = style.phaseDeg! * RAD + i / style.arms * TAU;
    const d = pathWithSamples(t => project(plus(times(axis, height * (1 - t)),
      onCircle(phase + twist * RAD * (1 - t), style.radius * t))));
    result.marks.push({role: 'spiral-arm', d});
  }
  return result;
}

export function rigidBodyAngularGeometry(input: RigidBodyAngularInput): RigidBodyAngularGeometry {
  if (input?.inputKind === 'display-proxy') return observedGeometry(input);
  if (input?.inputKind === 'record') return rawGeometry(input);
  throw new Error('unknown angular input kind');
}

export function rigidBodyAngularViewport(model: RigidBodyAngularGeometry): readonly [number, number, number, number] {
  if (model.inputKind !== 'record' || !model.marks.length) return model.viewBox;
  const [, , width, height] = model.viewBox;
  let left = 0, top = 0, right = width, bottom = height;
  const margin = model.paint.wireWidth / 2 + 1;
  // Record paths contain only straight segments. Their vertices enclose the round joins and butt caps.
  for (const {d} of model.marks) {
    for (const [, x, y] of d.matchAll(/[ML] ([^ ]+) ([^ ]+)/g)) {
      left = Math.min(left, Math.floor(Number(x) - margin));
      top = Math.min(top, Math.floor(Number(y) - margin));
      right = Math.max(right, Math.ceil(Number(x) + margin));
      bottom = Math.max(bottom, Math.ceil(Number(y) + margin));
    }
  }
  return [left, top, right - left, bottom - top];
}

export function rigidBodyAngularFromRecord(record: RigidBodyAngularRecord, options: RigidBodyAngularOptions): RecordInput {
  const copied: RecordInput = {inputKind: 'record', record: {...record, origin: vector(record.origin, 'origin'),
    axis: record.axis === null ? null : vector(record.axis, 'rotation axis')}, options: {...options, paint: {...options.paint},
    style: {...options.style}, camera: {...options.camera, frame: point(options.camera.frame, 'frame'),
      center: point(options.camera.center, 'camera center'), anglesDeg: vector(options.camera.anglesDeg, 'camera angles')}}};
  rigidBodyAngularGeometry(copied);
  return copied;
}
