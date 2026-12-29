import { agentVisColor } from '../_shared/agent-vis.ts';
import { annularPath, polar } from '../_shared/smartadp.ts';

type Point = readonly [number, number];
type Band = readonly [inner: number, divide: number, outer: number];
type State = 'rest' | 'stress';
type Segment<T> = { id: number; rest: T | null; stress: T | null };
type ColorStop = { at: number; color: string };
type Disc = { radius: number; fill: string; outline?: boolean };
type PublicationStyle = {
  outlineColor: string;
  ringWidth: number;
  dividerWidth: number;
  horizontalScale: number;
  edgeSmoothing: number;
};

type Layout = {
  frame: Point;
  center: Point;
  /** Bands are ordered apical, mid-cavity, basal. Each band has an inner rest half. */
  bands: readonly [Band, Band, Band];
  apexRadius: number;
};

export type PerfusionBullseyeInput = Layout & ({
  inputKind: 'record';
  record: {
    parameter: string;
    segments: readonly Segment<number>[];
    colorDomain: Point;
    colorStops: ColorStop[];
  };
} | {
  inputKind: 'display-proxy';
  display: {
    segments: readonly Segment<string>[];
    centerAppearance: readonly Disc[];
    publicationStyle?: PublicationStyle;
  };
});

const sections = [
  { bandIndex: 2, firstId: 1, count: 6 },
  { bandIndex: 1, firstId: 7, count: 6 },
  { bandIndex: 0, firstId: 13, count: 4 },
] as const;
const states = ['rest', 'stress'] as const;
const unknown = '#f3f3f3';
const isColor = (value: string) => /^#[0-9a-f]{6}$/i.test(value);
const finitePoint = (value: Point) => Array.isArray(value) && value.length === 2 && value.every(Number.isFinite);

function indexed<T>(segments: readonly Segment<T>[], upper: number, validValue: (value: T) => boolean) {
  const values = new Map<number, Segment<T>>();
  for (const segment of segments) {
    const { id, rest, stress } = segment;
    if (!Number.isInteger(id) || id < 1 || id > upper || values.has(id)) throw new Error('Segment ID out of range or duplicated');
    if ([rest, stress].some(value => value !== null && !validValue(value))) throw new Error('Invalid perfusion segment value');
    values.set(id, segment);
  }
  return values;
}

function fills(data: PerfusionBullseyeInput): (id: number, state: State) => string {
  if (data.inputKind === 'display-proxy') {
    const visible = indexed(data.display.segments, 16, isColor);
    return (id, state) => visible.get(id)?.[state] ?? unknown;
  }
  const { parameter, colorDomain, colorStops, segments } = data.record;
  if (!parameter.trim() || !finitePoint(colorDomain) || colorDomain[0] >= colorDomain[1]
      || !Number.isFinite(colorDomain[1] - colorDomain[0])) throw new Error('Specify parameter names and a shared color domain');
  if (colorStops.length < 2 || colorStops[0]!.at !== 0 || colorStops.at(-1)!.at !== 1
      || colorStops.some((stop, i) => !Number.isFinite(stop.at) || !isColor(stop.color)
        || (i > 0 && stop.at <= colorStops[i - 1]!.at))) throw new Error('Color scale must span 0–1 with strictly increasing breakpoints');
  const byId = indexed(segments, 17, Number.isFinite);
  const [low, high] = colorDomain;
  return (id, state) => {
    const value = byId.get(id)?.[state];
    if (value == null) return unknown;
    const fraction = Math.min(1, Math.max(0, (value - low) / (high - low)));
    return agentVisColor(colorStops, fraction);
  };
}

export function bullseyeGeometry(data: PerfusionBullseyeInput) {
  if (!finitePoint(data.frame) || data.frame.some(x => x <= 0) || !finitePoint(data.center)
      || !(data.apexRadius > 0 && Number.isFinite(data.apexRadius))) throw new Error('Invalid frame or apex display radius');
  const [cx, cy] = data.center;
  const { bands, apexRadius } = data;
  if (bands.length !== 3 || bands.some((part, i) =>
      part.length !== 3 || !part.every(Number.isFinite) || part[0] >= part[1] || part[1] >= part[2]
      || part[0] < (i === 0 ? apexRadius : bands[i - 1]![2]))) throw new Error('Invalid radius order for the three segmented rings');
  const fill = fills(data);
  const publicationStyle = data.inputKind === 'display-proxy' ? data.display.publicationStyle : undefined;
  if (publicationStyle) {
    const { outlineColor, ringWidth, dividerWidth, horizontalScale, edgeSmoothing } = publicationStyle;
    if (!isColor(outlineColor) || ![ringWidth, dividerWidth, horizontalScale].every(value =>
      Number.isFinite(value) && value > 0) || !Number.isFinite(edgeSmoothing)
      || edgeSmoothing < 0 || edgeSmoothing > .25) {
      throw new Error('Invalid source style');
    }
  }
  const sectors = sections.flatMap(({ bandIndex, firstId, count }) => {
    const [inner, divide, outer] = bands[bandIndex];
    const step = 360 / count;
    return Array.from({ length: count }, (_, i) => {
      const id = firstId + i;
      const start = -90 - (i + .5) * step;
      const rings: readonly (readonly [number, number])[] = [[inner, divide], [divide, outer]];
      return states.map((state, index) => {
        const [innerRadius, outerRadius] = rings[index]!;
        return { id, state, start, innerRadius, outerRadius, fill: fill(id, state),
          path: annularPath(cx, cy, outerRadius, innerRadius, start, start + step) };
      });
    }).flat();
  });
  const dividers = sections.flatMap(({ bandIndex, count }) => {
    const [inner,, outer] = bands[bandIndex];
    return Array.from({ length: count }, (_, i) => {
      const angle = -90 - (i + .5) * 360 / count;
      return { from: polar(cx, cy, inner, angle), to: polar(cx, cy, outer, angle) };
    });
  });
  const apexDiscs: readonly Disc[] = data.inputKind === 'record'
    ? [{ radius: apexRadius, fill: fill(17, 'stress'), outline: true },
       { radius: apexRadius / 2, fill: fill(17, 'rest'), outline: true }]
    : data.display.centerAppearance;
  if (apexDiscs.some(({ radius, fill: color }, i) => !Number.isFinite(radius) || radius <= 0
      || radius > apexRadius || (i > 0 && radius >= apexDiscs[i - 1]!.radius) || !isColor(color))) {
    throw new Error('Order source apical discs by descending radius');
  }
  return { sectors, outlines: bands.flatMap(([inner,, outer]) => [inner, outer]), dividers, apexDiscs,
    publicationStyle };
}
