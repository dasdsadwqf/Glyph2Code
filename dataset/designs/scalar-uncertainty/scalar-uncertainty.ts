import { agentVisColor } from '../_shared/agent-vis.ts';
import { annularPath, polar } from '../_shared/smartadp.ts';

type Pair = [number, number];
type Box = [number, number, number, number];
type RegionRole = 'lower' | 'mean' | 'upper';

export type ScalarUncertaintyMode = 'unimodal' | 'pie' | 'isotropic';

export interface ScalarUncertaintyComponent {
  id: string;
  mean: number;
  std: number;
  weight: number;
}

export interface ScalarUncertaintyRecord {
  id: string;
  components: ScalarUncertaintyComponent[] | null;
}

export interface ScalarUncertaintyOptions {
  colorDomain: Pair;
  colorStops: { at: number; color: string }[];
  outOfDomain: 'clamp' | 'error';
  startAngle: number;
}

interface RegionPaint {
  id: string;
  fill: string;
}

interface RectRegion extends RegionPaint {
  kind: 'rect';
  x: number;
  y: number;
  width: number;
  height: number;
}

interface CircleRegion extends RegionPaint {
  kind: 'circle';
  cx: number;
  cy: number;
  r: number;
}

interface SectorRegion extends RegionPaint {
  kind: 'sector';
  cx: number;
  cy: number;
  inner: number;
  outer: number;
  start: number;
  end: number;
}

export type ScalarUncertaintyRegion = RectRegion | CircleRegion | SectorRegion;

export interface ScalarUncertaintyData {
  inputKind: 'display-proxy' | 'record';
  frame: Pair;
  plot: Box;
  center: Pair;
  innerRadius: number;
  outerRadius: number;
  mode: ScalarUncertaintyMode;
  proxy: { regions: ScalarUncertaintyRegion[] } | null;
  record: ScalarUncertaintyRecord | null;
  options: ScalarUncertaintyOptions | null;
}

interface ComponentFraction extends ScalarUncertaintyComponent {
  fraction: number;
}

interface RegionData {
  role?: RegionRole;
  componentId?: string;
  value?: number;
  fraction?: number;
  colorFraction?: number;
  inner?: number;
  outer?: number;
  start?: number;
  end?: number;
  paintFromCenter?: true;
}

interface ScalarUncertaintyGeometry {
  viewBox: Box;
  plot: Box;
  mode: ScalarUncertaintyMode;
  state: 'display-proxy' | 'unknown' | 'empty' | 'zero' | 'known';
  recordId: string | null;
  summary: { components: ComponentFraction[] | null };
  pieBackground: string | null;
  regions: (ScalarUncertaintyRegion & RegionData)[];
}

function requireValid(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`ScalarUncertainty ${message}`);
}

function objectValue(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function nonemptyId(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function rgb(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value);
}

function finiteTuple(value: unknown, length: number): boolean {
  return Array.isArray(value) && value.length === length && [...value].every(Number.isFinite);
}

function validRect(x: number, y: number, width: number, height: number) {
  const right = x + width;
  const bottom = y + height;
  return [x, y, width, height, right, bottom].every(Number.isFinite) && right > x && bottom > y;
}

function validCircle(cx: number, cy: number, radius: number) {
  const left = cx - radius;
  const right = cx + radius;
  const top = cy - radius;
  const bottom = cy + radius;
  return [cx, cy, radius, left, right, top, bottom].every(Number.isFinite) &&
    left < cx && top < cy && right > cx && bottom > cy;
}

function distinctRadii(cx: number, cy: number, inner: number, outer: number) {
  return outer > inner && (
    cx + inner !== cx + outer || cx - inner !== cx - outer ||
    cy + inner !== cy + outer || cy - inner !== cy - outer
  );
}

function fullTurn(start: number, end: number) {
  const span = end - start;
  // Adding a turn to a fractional angle can make endpoint subtraction round on either side of 360.
  return span === 360 || end === start + 360 && Math.abs(span - 360) <= 360 * Number.EPSILON;
}

function sectorAngles(start: number, end: number): Pair {
  const svgStart = start % 360 - 90;
  return [svgStart, svgStart + (fullTurn(start, end) ? 360 : end - start)];
}

function validSector({ cx, cy, inner, outer, start, end }: SectorRegion) {
  const span = end - start;
  const full = fullTurn(start, end);
  if (!Number.isFinite(start) || !Number.isFinite(end) || span <= 0 || span > 360 && !full ||
    !validCircle(cx, cy, outer) || !(inner === 0 || validCircle(cx, cy, inner)) ||
    !distinctRadii(cx, cy, inner, outer)) return false;
  if (full) return true;
  const [from, to] = sectorAngles(start, end);
  if (to <= from || to - from >= 360) return false;
  // A pie slice needs distinct endpoints at its outer arc and at every nonzero inner arc.
  return [inner, outer].every(radius => {
    if (radius === 0) return true;
    const a = polar(cx, cy, radius, from);
    const b = polar(cx, cy, radius, to);
    return a.x !== b.x || a.y !== b.y;
  });
}

/** The shared helper takes degrees from the positive x axis and uses a single SVG arc per boundary. */
export function scalarUncertaintySectorPath(region: SectorRegion & RegionData) {
  const { cx, cy, outer } = region;
  const inner = region.paintFromCenter ? 0 : region.inner;
  const [start, end] = sectorAngles(region.start, region.end);
  if (!fullTurn(region.start, region.end)) return annularPath(cx, cy, outer, inner, start, end);
  const half = start + 180;
  return `${annularPath(cx, cy, outer, inner, start, half)} ${annularPath(cx, cy, outer, inner, half, end)}`;
}

function validateLayout(data: ScalarUncertaintyData) {
  requireValid(finiteTuple(data.frame, 2) && data.frame[0] > 0 && data.frame[1] > 0, 'Frame dimensions must be finite and positive');
  requireValid(finiteTuple(data.plot, 4), 'Plot coordinates and dimensions must be finite');
  const [x, y, width, height] = data.plot;
  const right = x + width;
  const bottom = y + height;
  requireValid(validRect(...data.plot) && x >= 0 && y >= 0 && right <= data.frame[0] && bottom <= data.frame[1],
    'Plot area must be positive and fit inside the frame');
  requireValid(finiteTuple(data.center, 2), 'Center coordinates must be finite');
  const [cx, cy] = data.center;
  requireValid(cx > x && cx < right && cy > y && cy < bottom, 'Center must lie within the plot');
  const cornerRadius = Math.hypot(Math.max(cx - x, right - cx), Math.max(cy - y, bottom - cy));
  requireValid(validCircle(cx, cy, data.innerRadius) && validCircle(cx, cy, data.outerRadius) &&
    distinctRadii(cx, cy, data.innerRadius, data.outerRadius) && Number.isFinite(cornerRadius) &&
    data.outerRadius < cornerRadius, 'Both radii must be finite and positive with space outside the rings in the plot');
  requireValid(['unimodal', 'pie', 'isotropic'].includes(data.mode), 'Invalid distribution mode');
  return cornerRadius;
}

function sourceRegions(data: ScalarUncertaintyData): ScalarUncertaintyRegion[] {
  const { proxy, record, options } = data;
  requireValid(record === null && options === null && objectValue(proxy) && Array.isArray(proxy.regions),
    'Supply display regions and set raw records and palette options to null for display proxies');
  const ids = new Set<string>();
  const regions: ScalarUncertaintyRegion[] = [];
  for (const region of proxy.regions) {
    requireValid(objectValue(region) && nonemptyId(region.id) && !ids.has(region.id) && rgb(region.fill),
      'Proxy regions need unique nonempty IDs and six-digit hexadecimal RGB');
    const { id, fill, kind } = region;
    ids.add(id);
    switch (kind) {
      case 'rect': {
        const { x, y, width, height } = region;
        requireValid(validRect(x, y, width, height), 'Invalid proxy rectangle position or dimensions');
        regions.push({ id, fill, kind, x, y, width, height });
        break;
      }
      case 'circle': {
        const { cx, cy, r } = region;
        requireValid(validCircle(cx, cy, r), 'Invalid proxy circle coordinates or radius');
        regions.push({ id, fill, kind, cx, cy, r });
        break;
      }
      case 'sector': {
        const { cx, cy, inner, outer, start, end } = region;
        requireValid(validSector(region), 'Invalid proxy sector coordinates, radius or angle');
        regions.push({ id, fill, kind, cx, cy, inner, outer, start, end });
        break;
      }
      default:
        throw new Error('Invalid ScalarUncertainty display proxy region type');
    }
  }
  return regions;
}

function validateOptions(options: ScalarUncertaintyOptions) {
  requireValid(objectValue(options) && finiteTuple(options.colorDomain, 2) &&
    options.colorDomain[1] > options.colorDomain[0], 'colorDomain must be finite and strictly increasing');
  requireValid(options.outOfDomain === 'clamp' || options.outOfDomain === 'error', 'Specify behavior outside the color domain');
  requireValid(Number.isFinite(options.startAngle), 'startAngle must be finite');
  const stops = options.colorStops;
  requireValid(Array.isArray(stops) && stops.length >= 2 && stops[0]?.at === 0 && stops.at(-1)?.at === 1 &&
    [...stops].every((stop, index) => objectValue(stop) && rgb(stop.color) && Number.isFinite(stop.at) &&
      (index === 0 || stop.at > stops[index - 1]!.at)), 'colorStops must define a strictly increasing RGB scale spanning 0 to 1');
}

function normalizeComponents(components: ScalarUncertaintyComponent[], mode: ScalarUncertaintyMode) {
  const ids = new Set<string>();
  const positive: ScalarUncertaintyComponent[] = [];
  let maxWeight = 0;
  for (const item of components) {
    requireValid(objectValue(item) && nonemptyId(item.id) && !ids.has(item.id) &&
      [item.mean, item.std, item.weight].every(Number.isFinite) && item.std >= 0 && item.weight >= 0,
    'Components require unique nonempty IDs, finite means and finite nonnegative standard deviations and weights');
    const { id, mean, std, weight } = item;
    ids.add(id);
    if (weight > 0) {
      positive.push({ id, mean, std, weight });
      maxWeight = Math.max(maxWeight, weight);
    }
  }
  requireValid(mode !== 'unimodal' || positive.length <= 1, 'Unimodal mode accepts at most one positive-weight component');
  // Each scaled weight is at most one, so even very large finite relative weights can be summed safely.
  const scaledTotal = positive.reduce((sum, item) => sum + item.weight / maxWeight, 0);
  const weighted = positive.map(item => {
    const fraction = (item.weight / maxWeight) / scaledTotal;
    requireValid(fraction > 0, 'Normalization of positive weights exceeds floating-point precision');
    return { ...item, fraction };
  });
  if (mode === 'isotropic') weighted.sort((a, b) => a.mean - b.mean);
  return weighted;
}

function regionPaint(
  options: ScalarUncertaintyOptions, item: ComponentFraction, role: RegionRole, value: number,
): RegionPaint & RegionData {
  requireValid(Number.isFinite(value), 'Derived component values must be finite');
  const [lo, hi] = options.colorDomain;
  requireValid(options.outOfDomain === 'clamp' || value >= lo && value <= hi, 'Derived component value outside explicit color domain');
  const span = hi - lo;
  let colorFraction: number;
  if (value <= lo) colorFraction = 0;
  else if (value >= hi) colorFraction = 1;
  else if (Number.isFinite(span)) colorFraction = (value - lo) / span;
  else colorFraction = (value / 2 - lo / 2) / (hi / 2 - lo / 2);
  return {
    id: `${item.id}:${role}`, role, componentId: item.id, value, fraction: item.fraction, colorFraction,
    fill: agentVisColor(options.colorStops, colorFraction),
  };
}

function pieRegions(
  data: ScalarUncertaintyData, items: ComponentFraction[], options: ScalarUncertaintyOptions, cornerRadius: number,
): ScalarUncertaintyGeometry['regions'] {
  const [cx, cy] = data.center;
  const { innerRadius, outerRadius } = data;
  const startAngle = options.startAngle % 360;
  let cumulative = 0;
  let start = startAngle;
  const regions: ScalarUncertaintyGeometry['regions'] = [];
  for (const [index, item] of items.entries()) {
    cumulative += item.fraction;
    const end = startAngle + (index === items.length - 1 ? 360 : cumulative * 360);
    const bands = [
      ['upper', item.mean + item.std, outerRadius, cornerRadius],
      ['mean', item.mean, innerRadius, outerRadius],
      ['lower', item.mean - item.std, 0, innerRadius],
    ] as const;
    for (const [role, value, inner, outer] of bands) {
      // Nest the painted wedges so the composited edges blend into underlying color.
      const region = {
        ...regionPaint(options, item, role, value), kind: 'sector' as const,
        cx, cy, inner, outer, start, end, paintFromCenter: true as const,
      };
      requireValid(validSector(region), 'Positive-weight sector exceeds coordinate or angular precision');
      regions.push(region);
    }
    start = end;
  }
  return regions;
}

function concentricRegions(
  data: ScalarUncertaintyData, items: ComponentFraction[], options: ScalarUncertaintyOptions,
): ScalarUncertaintyGeometry['regions'] {
  const [x, y, width, height] = data.plot;
  const [cx, cy] = data.center;
  const { innerRadius, outerRadius } = data;
  const first = items[0]!;
  const last = items.at(-1)!;
  let cumulative = 0;
  let inner = innerRadius;
  const rings: (CircleRegion & RegionData)[] = [];
  for (const [index, item] of items.entries()) {
    cumulative += item.fraction;
    const outer = index === items.length - 1 ? outerRadius : innerRadius + cumulative * (outerRadius - innerRadius);
    requireValid(distinctRadii(cx, cy, inner, outer), 'Positive-weight ring width exceeds coordinate precision');
    rings.push({
      ...regionPaint(options, item, 'mean', item.mean), kind: 'circle', cx, cy, r: outer, inner, outer,
    });
    inner = outer;
  }
  return [
    {
      ...regionPaint(options, last, 'upper', last.mean + last.std), kind: 'rect', x, y, width, height, inner: outerRadius,
    },
    ...rings.reverse(),
    {
      ...regionPaint(options, first, 'lower', first.mean - first.std), kind: 'circle',
      cx, cy, r: innerRadius, inner: 0, outer: innerRadius,
    },
  ];
}

export function scalarUncertaintyGeometry(data: ScalarUncertaintyData): ScalarUncertaintyGeometry {
  const cornerRadius = validateLayout(data);
  const { frame, inputKind, mode, record, options, proxy } = data;
  const model: ScalarUncertaintyGeometry = {
    viewBox: [0, 0, ...frame], plot: [...data.plot], mode, state: 'unknown', recordId: null,
    summary: { components: null }, pieBackground: null, regions: [],
  };
  if (inputKind === 'display-proxy') {
    model.state = 'display-proxy';
    model.regions = sourceRegions(data);
    return model;
  }

  requireValid(inputKind === 'record' && proxy === null, 'Remove display proxies for raw record input');
  if (options !== null) validateOptions(options);
  if (record === null) return model;
  requireValid(objectValue(record) && nonemptyId(record.id) &&
    (record.components === null || Array.isArray(record.components)), 'Require a nonempty raw ID and a component array or null');
  model.recordId = record.id;
  if (record.components === null) return model;
  requireValid(options !== null, 'Existing components require explicit color domain and display options');

  const components = normalizeComponents(record.components, mode);
  model.summary.components = components;
  model.state = record.components.length === 0 ? 'empty' : components.length === 0 ? 'zero' : 'known';
  if (components.length && mode === 'pie') {
    model.regions = pieRegions(data, components, options, cornerRadius);
    model.pieBackground = model.regions[0]!.fill;
  } else if (components.length) {
    model.regions = concentricRegions(data, components, options);
  }
  return model;
}

/** Snapshot caller data and retain the fixed frame and layout. */
export function scalarUncertaintyFromRecord(
  base: ScalarUncertaintyData, record: ScalarUncertaintyRecord | null, options: ScalarUncertaintyOptions | null,
): ScalarUncertaintyData {
  const { frame, plot, center, innerRadius, outerRadius, mode } = base;
  const result: ScalarUncertaintyData = {
    inputKind: 'record', frame, plot, center, innerRadius, outerRadius, mode, proxy: null, record, options,
  };
  scalarUncertaintyGeometry(result);
  result.frame = [...frame];
  result.plot = [...plot];
  result.center = [...center];
  if (record !== null) {
    result.record = {
      id: record.id,
      components: record.components?.map(({ id, mean, std, weight }) => ({ id, mean, std, weight })) ?? null,
    };
  }
  if (options !== null) {
    result.options = {
      colorDomain: [...options.colorDomain], colorStops: options.colorStops.map(({ at, color }) => ({ at, color })),
      outOfDomain: options.outOfDomain, startAngle: options.startAngle,
    };
  }
  return result;
}
