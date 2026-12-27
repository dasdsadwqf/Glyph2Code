import type {VciHatchPublication} from './vci-hatch-publication';

type Point = readonly [number, number];
type Four = readonly [number, number, number, number];
type Palette = readonly [string, string, string, string];
type Role = 'printed-magnitude' | 'normal-distance' | 'cluster-id' | 'cluster-count';
type Hatch = {phase: number; spacing: number; lineWidth: number; color: string; opacity: number};
type Baseline = {strokeWidth: number; tickHeight: number; tickX?: number};
type Annotation = {role: Role; text: string; baseline: Point; fontSize: number; anchor?: 'start' | 'middle'};

export const VCI_DIMENSIONS = ['sepal-length', 'sepal-width', 'petal-length', 'petal-width'] as const;

export type VciTransitionOptions = {
  frame: Point;
  left: number;
  width: number;
  baselineY: number;
  pixelsPerTransitionUnit: number;
  palette?: Palette;
  background?: string;
  baseline?: Baseline;
  hatch?: Hatch;
  labelFontSize?: number;
};

export type VciTransitionRecord = {
  clusterId?: string;
  interfaceCount?: number | null;
  meanNormalDistance?: number | null;
  reading: {kind: 'components'; values: Four} | {kind: 'weighted-normal'; normal: Four; transitionSize: number} | null;
};

export type VciTransitionDisplay = {
  inputKind: 'display-proxy';
  sourceKey: string;
  clusterId: string;
  interfaceCount: number | null;
  observedSignedComponents: Four;
  layout: VciTransitionOptions;
  visibleAnnotations?: readonly Annotation[];
  publicationSampling?: true;
  publicationHatches?: Partial<Record<typeof VCI_DIMENSIONS[number], VciHatchPublication>>;
};

type RecordInput = {inputKind: 'record'; record: VciTransitionRecord; options: VciTransitionOptions};
export type VciTransitionInput = RecordInput | VciTransitionDisplay;

export type VciTransitionGeometry = {
  inputKind: VciTransitionInput['inputKind'];
  state: 'ready' | 'zero' | 'unknown' | 'display-observed';
  sourceKey: string | null;
  clusterId: string | null;
  interfaceCount: number | null;
  scientificSignedComponents: Four | null;
  displayedSignedComponents: Four | null;
  meanNormalDistance: number | null;
  stackMagnitude: number | null;
  viewBox: readonly [0, 0, number, number];
  background: string;
  topClipped: boolean;
  bars: {
    dimension: typeof VCI_DIMENSIONS[number]; component: number; x: number; y: number; height: number;
    width: number; fill: string; hatchPath: string;
  }[];
  hatch: Hatch;
  baseline: {y: number; strokeWidth: number; tickHeight: number; tickX: number} | null;
  annotations: Annotation[];
};

const LIMIT = 32768;
const CHART_PALETTE: Palette = ['#7fc97f', '#beaed4', '#fdc086', '#ffff99'];
const DEFAULT_HATCH: Hatch = {phase: 0, spacing: 16, lineWidth: 1.2, color: '#000000', opacity: .9};
const ROLES: readonly Role[] = ['printed-magnitude', 'normal-distance', 'cluster-id', 'cluster-count'];

function finite(value: number, field: string): number {
  if (!Number.isFinite(value)) throw new Error(field + ' must be finite');
  return value;
}

function range(value: number, low: number, high: number, field: string): number {
  if (!Number.isFinite(value) || value < low || value > high) throw new Error(field + ' is outside the SVG range');
  return value;
}

function coordinate(value: number, field: string): number {
  return range(value, -LIMIT, LIMIT, field);
}

function point(value: Point, field: string): Point {
  if (!Array.isArray(value) || value.length !== 2) throw new Error(field + ' requires x and y');
  return [coordinate(value[0], field), coordinate(value[1], field)];
}

function four(value: Four, field: string): Four {
  if (!Array.isArray(value) || value.length !== 4 || Array.from(value).some(n => !Number.isFinite(n))) {
    throw new Error(field + ' must contain four finite components');
  }
  return [value[0], value[1], value[2], value[3]];
}

function css(value: string): string {
  if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) throw new Error('a six-digit RGB color is required');
  return value;
}

function count(value: number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  if (!Number.isSafeInteger(value) || value < 0) throw new Error('interface count must be a nonnegative integer');
  return value;
}

function label(value: string | undefined, field: string): string | null {
  if (value === undefined) return null;
  if (typeof value !== 'string' || !value.trim() || value.length > 80) throw new Error(field + ' must be a nonempty short label');
  return value;
}

function head(reading: VciTransitionRecord['reading']): Four | null {
  if (reading === null) return null;
  if (reading.kind === 'components') return four(reading.values, 'transition values');
  if (reading.kind !== 'weighted-normal') throw new Error('unknown transition reading');
  const normal = four(reading.normal, 'transition normal');
  const magnitude = finite(reading.transitionSize, 'transition size');
  if (magnitude < 0) throw new Error('transition size cannot be negative');
  if (magnitude === 0) return [0, 0, 0, 0];
  const maximum = Math.max(...normal.map(Math.abs));
  if (maximum === 0) throw new Error('positive transition size requires a nonzero normal');
  const scaled = normal.map(n => n / maximum) as unknown as Four;
  const orientation = scaled.reduce((sum, n) => sum + n, 0) < 0 ? -1 : 1;
  const length = Math.hypot(...scaled);
  return four(scaled.map(value => value === 0 ? 0 : (value / length) * magnitude * orientation) as unknown as Four,
    'weighted transition values');
}

function annotations(value: readonly Annotation[] | undefined): Annotation[] {
  if (!value) return [];
  if (!Array.isArray(value) || value.length > 8) throw new Error('invalid annotation layout');
  return value.map(mark => {
    if (!ROLES.includes(mark.role)) throw new Error('unrecognized annotation role');
    const anchor = mark.anchor ?? 'start';
    if (anchor !== 'start' && anchor !== 'middle') throw new Error('invalid annotation anchor');
    return {role: mark.role, text: label(mark.text, 'annotation text')!, anchor,
      baseline: point(mark.baseline, 'annotation baseline'), fontSize: range(mark.fontSize, .1, 150, 'annotation font size')};
  });
}

function linePattern(left: number, top: number, right: number, bottom: number, hatch: Hatch) {
  const margin = hatch.lineWidth * .75;
  const first = Math.ceil((left + top - margin - hatch.phase) / hatch.spacing);
  const last = Math.floor((right + bottom + margin - hatch.phase) / hatch.spacing);
  if (last - first > 4096) throw new Error('hatch would generate too many segments');
  let path = '';
  for (let index = first; index <= last; index++) {
    const v = hatch.phase + index * hatch.spacing;
    const start = Math.max(left - margin, v - bottom - margin);
    const end = Math.min(right + margin, v - top + margin);
    if (end > start) path += 'M ' + start + ' ' + (v - start) + ' L ' + end + ' ' + (v - end) + ' ';
  }
  return path.trimEnd();
}

function layout(values: Four | null, options: VciTransitionOptions) {
  const [w, h] = point(options.frame, 'frame');
  const viewBox = [0, 0, range(w, 1, LIMIT, 'frame width'), range(h, 1, LIMIT, 'frame height')] as const;
  const left = coordinate(options.left, 'bar left');
  const width = range(options.width, .001, LIMIT, 'bar width');
  const right = coordinate(left + width, 'bar right');
  const base = coordinate(options.baselineY, 'bar baseline');
  const scale = range(options.pixelsPerTransitionUnit, .000000000001, 1e15, 'transition scale');
  const palette = options.palette ?? CHART_PALETTE;
  if (!Array.isArray(palette) || palette.length !== 4) throw new Error('palette requires four dimension colors');
  palette.forEach(css);
  const inputHatch = options.hatch ?? DEFAULT_HATCH;
  const hatch = {
    spacing: range(inputHatch.spacing, 2, LIMIT, 'hatch spacing'),
    phase: coordinate(inputHatch.phase, 'hatch phase'),
    lineWidth: range(inputHatch.lineWidth, .01, 32, 'hatch line width'),
    opacity: range(inputHatch.opacity, 0, 1, 'hatch opacity'),
    color: css(inputHatch.color),
  };
  let top = base;
  const bars: VciTransitionGeometry['bars'] = [];
  for (const [index, component] of (values ?? []).entries()) {
    if (component === 0) continue;
    const height = Math.abs(component) * scale;
    const bottom = top;
    top = coordinate(top - height, 'projected bar top');
    bars.push({dimension: VCI_DIMENSIONS[index]!, component, x: left, y: top, height, width, fill: palette[index]!,
      hatchPath: component < 0 ? linePattern(left, top, right, bottom, hatch) : ''});
  }
  const rule = options.baseline;
  const baseline = rule ? {y: base, strokeWidth: range(rule.strokeWidth, .05, 40, 'baseline stroke width'),
    tickHeight: range(rule.tickHeight, 0, LIMIT, 'tick height'),
    tickX: coordinate(rule.tickX ?? (left + right) / 2, 'tick x')} : null;
  const stackMagnitude = values === null ? null : finite(values.reduce((sum, value) => sum + Math.abs(value), 0), 'stack magnitude');
  return {viewBox, hatch, baseline, bars, topClipped: top < 0, stackMagnitude, background: css(options.background ?? '#ffffff'), top};
}

function observed(input: VciTransitionDisplay): VciTransitionGeometry {
  label(input.sourceKey, 'source key');
  const visible = four(input.observedSignedComponents, 'observed transition values');
  const {top: _top, ...body} = layout(visible, input.layout);
  return {...body, inputKind: 'display-proxy', state: 'display-observed', sourceKey: input.sourceKey,
    clusterId: label(input.clusterId, 'cluster ID'), interfaceCount: count(input.interfaceCount),
    scientificSignedComponents: null, displayedSignedComponents: visible, meanNormalDistance: null,
    annotations: annotations(input.visibleAnnotations)};
}

function raw(input: RecordInput): VciTransitionGeometry {
  const {record, options} = input;
  const values = head(record.reading);
  const {top, ...body} = layout(values, options);
  const clusterId = label(record.clusterId, 'cluster ID');
  const interfaceCount = count(record.interfaceCount);
  const meanNormalDistance = record.meanNormalDistance == null ? null : range(record.meanNormalDistance, 0, 1, 'normal distance');
  const font = range(options.labelFontSize ?? 12, .1, 150, 'label font size');
  const cx = options.left + options.width / 2;
  const marks: Annotation[] = [];
  const add = (role: Role, text: string, y: number) => marks.push({role, text, baseline: [cx, y], fontSize: font, anchor: 'middle'});
  if (body.stackMagnitude !== null) add('printed-magnitude', body.stackMagnitude.toFixed(2), top - (meanNormalDistance === null ? 3 : font + 3));
  if (meanNormalDistance !== null) add('normal-distance', '~' + meanNormalDistance.toFixed(2), top - 3);
  if (clusterId !== null) add('cluster-id', clusterId, options.baselineY + font + 4);
  if (interfaceCount !== null) add('cluster-count', '#' + interfaceCount, options.baselineY + (clusterId === null ? 1 : 2) * font + 4);
  const state = values === null ? 'unknown' : body.stackMagnitude === 0 ? 'zero' : 'ready';
  return {...body, inputKind: 'record', state, sourceKey: null, clusterId, interfaceCount, meanNormalDistance,
    scientificSignedComponents: values, displayedSignedComponents: values, annotations: annotations(marks)};
}

export function vciTransitionGeometry(input: VciTransitionInput): VciTransitionGeometry {
  if (input?.inputKind === 'display-proxy') return observed(input);
  if (input?.inputKind === 'record') return raw(input);
  throw new Error('unknown VCI transition input kind');
}

export function vciTransitionFromRecord(record: VciTransitionRecord, options: VciTransitionOptions): RecordInput {
  const reading = record.reading;
  const copied = reading === null ? null : reading.kind === 'components'
    ? {...reading, values: four(reading.values, 'transition values')}
    : {...reading, normal: four(reading.normal, 'transition normal')};
  const input: RecordInput = {inputKind: 'record', record: {...record, reading: copied},
    options: {...options, frame: [...options.frame], palette: options.palette && [...options.palette],
      hatch: options.hatch && {...options.hatch}, baseline: options.baseline && {...options.baseline}}};
  vciTransitionGeometry(input);
  return input;
}
