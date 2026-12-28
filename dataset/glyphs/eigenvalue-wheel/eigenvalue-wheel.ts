import {tracelessTensorModes} from '../_shared/eigenvalue-manifold.ts';
import {tensorCamera} from '../_shared/general-tensor-3d.ts';
import {superellipsoidPoint, type Vec3} from '../_shared/tensor.ts';

type Point = readonly [number, number];
type Statistics =
  | {kind: 'eigenvalues'; sorted: Vec3}
  | {kind: 'moments'; mean: number; variance: number; thetaRadians: number};

export type EigenvalueWheelRecord = {id?: string; statistics: Statistics | null};
type Colors = {base: string; highlights: string; light: Vec3; ambient?: number; diffuse?: number; specular?: number; shininess?: number};
type RawSurface = {center: Point; pixelsPerUnit: number; camera: Vec3; sharpness?: number; colors?: Colors};

export type EigenvalueWheelOptions = {
  frame: Point;
  wheel: {zero: Point; pixelsPerEigenvalue: number; axisRange?: Point};
  surface?: RawSurface;
};

type SourceWheel = {
  center: Point; radius: number; zeroX: number; axis: Point; color: string;
  axisWidth?: number; circleWidth?: number; spokeWidth?: number; tickWidth?: number;
  zeroWidth?: number; zeroHalfHeight?: number; tickHalfHeight?: number; dotRadius?: number; dash?: Point;
};

type SourceSurface = {
  center: Point; projection: readonly [Vec3, Vec3]; depthProjection?: Vec3; shapeExponents: Point;
  ringCount: number; angleCount: number; longitudeShiftSteps?: number; equatorialPoleCoordinate?: number; colors: Colors;
  outline?: {color: string; width: number};
};
type SourceAnnotation = {text: 'π' | 'Θ' | '0'; baseline: Point; fontSize: number; fontFamily: 'Symbol' | 'Times New Roman'};

export type EigenvalueWheelSource = {
  inputKind: 'source'; caseKey: string; thetaRadians: number; frame: Point; wheel: SourceWheel; surface: SourceSurface;
  annotations?: readonly SourceAnnotation[];
};
type RawInput = {inputKind: 'raw'; record: EigenvalueWheelRecord; options: EigenvalueWheelOptions};
export type EigenvalueWheelInput = RawInput | EigenvalueWheelSource;

const TAU = 2 * Math.PI;
const PHASES = [0, -TAU / 3, TAU / 3];
const DEFAULT_COLORS: Colors = {base: '#59595c', highlights: '#ecedee', light: [-.3, -.45, 1]};
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec3, b: Vec3): Vec3 =>
  [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v: Vec3): Vec3 => {
  const length = Math.hypot(...v);
  return length === 0 ? [0, 0, 0] : [v[0] / length, v[1] / length, v[2] / length];
};

function checked(value: number, minimum: number, maximum: number, field: string) {
  if (!Number.isFinite(value) || value < minimum || value > maximum) throw new Error('Invalid ' + field);
  return value;
}

function pair(value: Point, name: string, minimum = -1e5, maximum = 1e5): Point {
  if (!Array.isArray(value) || value.length !== 2) throw new Error('Invalid ' + name);
  return [checked(value[0], minimum, maximum, name), checked(value[1], minimum, maximum, name)];
}

function triple(value: Vec3, name: string, minimum = -1e5, maximum = 1e5): Vec3 {
  if (!Array.isArray(value) || value.length !== 3) throw new Error('Invalid ' + name);
  return [checked(value[0], minimum, maximum, name), checked(value[1], minimum, maximum, name), checked(value[2], minimum, maximum, name)];
}

function rgb(color: string): Vec3 {
  if (typeof color !== 'string' || !/^#[a-f0-9]{6}$/i.test(color)) throw new Error('Invalid color');
  return [1, 3, 5].map(offset => Number.parseInt(color.slice(offset, offset + 2), 16)) as unknown as Vec3;
}

function material(colors: Colors) {
  rgb(colors.base);
  rgb(colors.highlights);
  const light = triple(colors.light, 'light');
  if (!Math.hypot(...light)) throw new Error('Invalid light');
  return {base: colors.base, highlights: colors.highlights, light,
    ambient: checked(colors.ambient ?? 0, 0, 1, 'ambient'),
    diffuse: checked(colors.diffuse ?? .9, 0, 2, 'diffuse'),
    specular: checked(colors.specular ?? .14, 0, 2, 'specular'),
    shininess: checked(colors.shininess ?? 17, .5, 128, 'shininess')};
}

function modeAt(theta: number) {
  const m = Math.cos(3 * theta);
  return Math.abs(m) < 1e-14 ? 0 : m;
}

function thetaAtAngle(theta: number) {
  return checked(theta, 0, Math.PI / 3, 'theta');
}

function knownRecord(record: EigenvalueWheelRecord) {
  if (record.id !== undefined && (typeof record.id !== 'string' || !record.id.trim())) throw new Error('Invalid id');
  const statistics = record.statistics;
  if (statistics === null) return {id: record.id, statistics: null};
  if (statistics.kind === 'moments') {
    return {id: record.id, statistics: {kind: 'moments' as const,
      mean: checked(statistics.mean, -1e9, 1e9, 'mean'),
      variance: checked(statistics.variance, 0, 1e18, 'variance'), thetaRadians: thetaAtAngle(statistics.thetaRadians)}};
  }
  if (statistics.kind !== 'eigenvalues') throw new Error('Invalid statistics kind');
  const sorted = triple(statistics.sorted, 'eigenvalues', -1e9, 1e9);
  if (!(sorted[0] >= sorted[1] && sorted[1] >= sorted[2])) throw new Error('Expected sorted descending eigenvalues');
  return {id: record.id, statistics: {kind: 'eigenvalues' as const, sorted}};
}

export function eigenvalueWheelFromRecord(record: EigenvalueWheelRecord, options: EigenvalueWheelOptions): RawInput {
  const surface = options.surface;
  const axisRange = options.wheel.axisRange && pair(options.wheel.axisRange, 'axis range', -1e9, 1e9);
  if (axisRange && axisRange[0] >= axisRange[1]) throw new Error('Invalid axis range');
  return {inputKind: 'raw', record: knownRecord(record), options: {
    frame: pair(options.frame, 'frame', 1, 4096),
    wheel: {
      zero: pair(options.wheel.zero, 'zero'), pixelsPerEigenvalue: checked(options.wheel.pixelsPerEigenvalue, 1e-9, 1e5, 'wheel scale'),
      axisRange,
    },
    surface: surface && {center: pair(surface.center, 'surface center'),
      pixelsPerUnit: checked(surface.pixelsPerUnit, 1e-9, 1e5, 'surface scale'),
      camera: triple(surface.camera, 'camera', -3600, 3600),
      sharpness: checked(surface.sharpness ?? 3, 0, 12, 'sharpness'),
      colors: material(surface.colors ?? DEFAULT_COLORS)},
  }};
}

function fromStatistics(statistics: Statistics) {
  if (statistics.kind === 'moments') {
    const {mean, variance} = statistics;
    const thetaRadians = variance > 0 ? statistics.thetaRadians : null;
    const radius = Math.sqrt(2 * variance);
    const eigenvalues = PHASES.map(phase => mean + radius * Math.cos((thetaRadians ?? 0) + phase)) as unknown as Vec3;
    return {mean, variance, thetaRadians, eigenvalues: stableTies(eigenvalues, thetaRadians)};
  }
  const [a, b, c] = statistics.sorted;
  const mean = a / 3 + b / 3 + c / 3;
  // Variance computed from pair gaps keeps small deviations near a large isotropic level.
  const variance = ((a - b) ** 2 + (a - c) ** 2 + (b - c) ** 2) / 9;
  const {mode} = tracelessTensorModes(statistics.sorted);
  return {mean, variance, thetaRadians: mode === null ? null : Math.acos(mode) / 3, eigenvalues: statistics.sorted};
}

function stableTies(values: Vec3, theta: number | null): Vec3 {
  if (theta === 0) return [values[0], values[1], values[1]];
  if (theta === Math.PI / 3) return [values[0], values[0], values[2]];
  return values;
}

function wheelGeometry(wheel: SourceWheel, frame: Point, theta: number | null, eigenvalues: Vec3 | null) {
  const center = pair(wheel.center, 'wheel center');
  const radius = checked(wheel.radius, 0, 1e5, 'wheel radius');
  rgb(wheel.color);
  const axis = pair(wheel.axis, 'wheel axis');
  if (axis[0] >= axis[1]) throw new Error('Invalid wheel axis');
  const spans = (value: number, dimension: number) => value + radius >= 0 && value - radius <= dimension;
  return {
    center, radius, axis, color: wheel.color,
    visibleInFrame: spans(center[0], frame[0]) && spans(center[1], frame[1]),
    zeroX: checked(wheel.zeroX, -1e5, 1e5, 'wheel zero'),
    axisWidth: checked(wheel.axisWidth ?? 1, 0, 100, 'axis width'),
    circleWidth: checked(wheel.circleWidth ?? 1, 0, 100, 'circle width'),
    spokeWidth: checked(wheel.spokeWidth ?? 1.4, 0, 100, 'spoke width'),
    tickWidth: checked(wheel.tickWidth ?? 1.3, 0, 100, 'tick width'),
    zeroWidth: checked(wheel.zeroWidth ?? 2, 0, 100, 'zero width'),
    zeroHalfHeight: checked(wheel.zeroHalfHeight ?? 4.5, 0, 100, 'zero height'),
    tickHalfHeight: checked(wheel.tickHalfHeight ?? 2.5, 0, 100, 'tick height'),
    dotRadius: checked(wheel.dotRadius ?? 1.6, 0, 100, 'dot radius'),
    dash: pair(wheel.dash ?? [1, 1.4], 'dash', .01, 100),
    spokes: theta === null ? [] : PHASES.map((phase, index) => ({
      eigenvalue: eigenvalues?.[index] ?? null, index,
      end: [center[0] + radius * Math.cos(theta + phase), center[1] - radius * Math.sin(theta + phase)] as Point,
    })),
  };
}

type Face = {points: string; fill: string; depth: number};
type FacePaint = (normal: Vec3) => string;

function facesFromSurface(center: Point, exponents: Point, rings: number, columns: number, shift: number,
  project: (point: Vec3) => Vec3, colors: Colors, equatorialPole = 0, paint?: FacePaint): Face[] {
  const style = material(colors);
  const base = rgb(style.base);
  const bright = rgb(style.highlights);
  const light = unit(style.light);
  const vertices = Array.from({length: rings + 2}, (_, i) =>
    Array.from({length: columns}, (_, j) => {
      const shape = superellipsoidPoint(exponents[0], exponents[1], (i / (rings + 1) - .5) * Math.PI, (j + shift) / columns * TAU);
      // The printed mesh preserves a small equatorial offset from its original numeric sampler.
      return project(i * 2 === rings + 1 ? [equatorialPole, shape[1], shape[2]] : shape);
    }));
  const result: Face[] = [];
  for (let j = 0; j < columns; j++) {
    const k = (j + 1) % columns;
    for (let i = 0; i <= rings; i++) {
      const ring = vertices[i], next = vertices[i + 1];
      const face = i === 0 ? [ring[j], next[j], next[k]]
        : i === rings ? [ring[j], ring[k], next[k]] : [ring[j], ring[k], next[k], next[j]];
      let normal = unit(cross(sub(face[1], face[0]), sub(face[2], face[0])));
      const centroid = [0, 1, 2].map(n => face.reduce((sum, p) => sum + p[n], 0) / face.length) as unknown as Vec3;
      if (dot(normal, centroid) < 0) normal = [-normal[0], -normal[1], -normal[2]];
      if (normal[2] <= 1e-8) continue;
      const illumination = Math.max(0, dot(normal, light));
      const shade = Math.min(1, style.ambient + style.diffuse * illumination + style.specular * illumination ** style.shininess);
      const fill = paint ? paint(normal) : '#' + base.map((value, channel) =>
        Math.round(value + shade * (bright[channel] - value)).toString(16).padStart(2, '0')).join('');
      const points = face.map(p => (p[0] + center[0]).toFixed(3) + ',' + (p[1] + center[1]).toFixed(3)).join(' ');
      result.push({points, fill, depth: centroid[2]});
    }
  }
  return result.sort((a, b) => a.depth - b.depth);
}

function rawFaces(values: Vec3, options: RawSurface) {
  const [a, b, c] = values;
  checked(a * options.pixelsPerUnit, 0, 1e5, 'projected surface scale');
  const total = a + b + c;
  const linear = (a - b) / total;
  const planar = 2 * (b - c) / total;
  const exponent = (measure: number) => (1 - measure) ** (options.sharpness ?? 3);
  const exponents: Point = [exponent(Math.min(linear, planar)), exponent(Math.max(linear, planar))];
  const camera = tensorCamera(...options.camera);
  const toView = (point: Vec3): Vec3 => {
    const [u, v, w] = linear >= planar ? point : [point[1], point[2], point[0]];
    const [x, y, z] = camera([u * a, v * b, w * c]);
    return [x * options.pixelsPerUnit, -y * options.pixelsPerUnit, z * options.pixelsPerUnit];
  };
  return facesFromSurface(options.center, exponents, 23, 48, 0, toView, options.colors ?? DEFAULT_COLORS);
}

function outlineFromFaces(faces: Face[], outline: NonNullable<SourceSurface['outline']>) {
  rgb(outline.color);
  const width = checked(outline.width, 0, 100, 'outline width');
  const allPoints = new Set(faces.flatMap(face => face.points.split(' ')));
  const points = [...allPoints].map(value => value.split(',').map(Number) as unknown as Point);
  points.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  function chain(order: Point[]) {
    const hull: Point[] = [];
    for (const point of order) {
      while (hull.length > 1) {
        const a = hull[hull.length - 2], b = hull[hull.length - 1];
        if ((b[0] - a[0]) * (point[1] - a[1]) > (b[1] - a[1]) * (point[0] - a[0])) break;
        hull.pop();
      }
      hull.push(point);
    }
    return hull.slice(0, -1);
  }
  const hull = [...chain(points), ...chain(points.reverse())];
  return {color: outline.color, width, points: hull.map(point => point.join(',')).join(' ')};
}

export function sourceFaces(source: SourceSurface, paint?: FacePaint) {
  const center = pair(source.center, 'surface center');
  const exponent = pair(source.shapeExponents, 'surface exponents', .001, 8);
  const horizontal = triple(source.projection[0], 'horizontal projection');
  const vertical = triple(source.projection[1], 'vertical projection');
  const along = cross(horizontal, vertical).map(v => -v) as unknown as Vec3;
  const scale = Math.sqrt(Math.hypot(...horizontal) * Math.hypot(...vertical));
  const depth = source.depthProjection ? triple(source.depthProjection, 'depth projection')
    : unit(along).map(v => v * scale) as unknown as Vec3;
  if (Math.abs(dot(along, depth)) < 1e-7) throw new Error('Invalid surface projection');
  const rings = checked(source.ringCount, 3, 64, 'latitude rings');
  const columns = checked(source.angleCount, 6, 128, 'angular count');
  const shift = checked(source.longitudeShiftSteps ?? 0, -128, 128, 'longitude shift');
  const equator = checked(source.equatorialPoleCoordinate ?? 0, -.3, .3, 'equatorial coordinate');
  if (![rings, columns, shift].every(Number.isInteger)) throw new Error('Mesh dimensions must be integers');
  const faces = facesFromSurface(center, exponent, rings, columns, shift,
    point => [dot(point, horizontal), dot(point, vertical), dot(point, depth)], source.colors, equator, paint);
  return {faces, outline: source.outline ? outlineFromFaces(faces, source.outline) : null};
}

export function eigenvalueWheelGeometry(input: EigenvalueWheelInput) {
  if (input.inputKind === 'source') {
    if (typeof input.caseKey !== 'string' || !input.caseKey.trim()) throw new Error('Invalid case key');
    const frame = pair(input.frame, 'frame', 1, 4096);
    const theta = thetaAtAngle(input.thetaRadians);
    const annotations = (input.annotations ?? []).map(mark => {
      if (!['π', 'Θ', '0'].includes(mark.text) || !['Symbol', 'Times New Roman'].includes(mark.fontFamily)) {
        throw new Error('Invalid original annotation');
      }
      return {text: mark.text, fontFamily: mark.fontFamily, baseline: pair(mark.baseline, 'annotation baseline'),
        fontSize: checked(mark.fontSize, 1, 200, 'annotation size')};
    });
    return {inputKind: input.inputKind, caseKey: input.caseKey, id: null, frame, state: 'ready' as const,
      mean: null, variance: null, eigenvalues: null, thetaRadians: theta, mode: modeAt(theta),
      wheel: wheelGeometry(input.wheel, frame, theta, null), ...sourceFaces(input.surface),
      surfaceState: 'ready' as const, annotations};
  }
  if (input.inputKind !== 'raw') throw new Error('Invalid input kind');
  const {record, options} = eigenvalueWheelFromRecord(input.record, input.options);
  const common = {inputKind: input.inputKind, caseKey: null, id: record.id ?? null, frame: options.frame, annotations: []};
  if (record.statistics === null) {
    return {...common, state: 'unknown' as const, mean: null, variance: null, eigenvalues: null,
      thetaRadians: null, mode: null, wheel: null, faces: [], outline: null, surfaceState: 'unknown' as const};
  }
  const values = fromStatistics(record.statistics);
  const {zero, pixelsPerEigenvalue, axisRange} = options.wheel;
  const center = [zero[0] + pixelsPerEigenvalue * values.mean, zero[1]] as const;
  const axis = axisRange ? axisRange.map(v => zero[0] + v * pixelsPerEigenvalue) as unknown as Point : [0, options.frame[0]] as const;
  const wheel = wheelGeometry({center, radius: Math.sqrt(2 * values.variance) * pixelsPerEigenvalue,
    zeroX: zero[0], axis, color: '#231f20'}, options.frame, values.thetaRadians, values.eigenvalues);
  const surface = options.surface;
  const surfaceState = surface === undefined ? 'disabled' : values.eigenvalues[2] <= 0 ? 'unsupported-signed' : 'ready';
  return {...common, ...values, state: values.thetaRadians === null ? 'isotropic' as const : 'ready' as const,
    mode: values.thetaRadians === null ? null : modeAt(values.thetaRadians), wheel, surfaceState,
    faces: surface && surfaceState === 'ready' ? rawFaces(values.eigenvalues, surface) : [], outline: null};
}

export type EigenvalueWheelGeometry = ReturnType<typeof eigenvalueWheelGeometry>;
