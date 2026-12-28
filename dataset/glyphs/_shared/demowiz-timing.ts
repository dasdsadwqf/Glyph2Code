type Point = readonly [number, number];
type RGB = readonly [number, number, number];
type ViewBox = readonly [number, number, number, number];
type Affine = readonly [number, number, number, number, number, number];

export type DemoWizRouteSegment =
  | { kind: 'line'; to: Point }
  | { kind: 'quadratic'; control: Point; to: Point }
  | { kind: 'cubic'; control1: Point; control2: Point; to: Point };

interface ProgressRecord {
  mode: 'progress';
  viewBox: ViewBox;
  route: { start: Point; segments: readonly DemoWizRouteSegment[] };
  timing: { elapsedSeconds: number; durationSeconds: number } | null;
  style: {
    trackColor: string;
    progressColor: string;
    trackWidth: number;
    arrowHeadLength: number;
    arrowHeadWidth: number;
    completionFadeSeconds?: number;
  };
}

interface CountdownRecord {
  mode: 'countdown';
  viewBox: ViewBox;
  target: Point;
  remainingSeconds: number | null;
  style: {
    ringRadii: readonly [number, number, number];
    ringWidth: number;
    ringColor: string;
    crossArmLengths: Point;
    crossWidth: number;
    targetColor: string;
  };
}

export type DemoWizRecord = ProgressRecord | CountdownRecord;
export type DemoWizProgressRecordInput = ProgressRecord & { inputKind: 'record' };
export type DemoWizCountdownRecordInput = CountdownRecord & { inputKind: 'record' };
export type DemoWizRecordInput = DemoWizProgressRecordInput | DemoWizCountdownRecordInput;

interface DisplayInput {
  inputKind: 'display-proxy';
  sourceKey: string;
  sourceViewport: { viewBox: ViewBox; nativeToViewport: Affine };
}

export interface DemoWizProgressObservation {
  outlineSeqno: number;
  outlineVerticesPdf: readonly Point[];
  greenSeqno: number;
  greenVerticesPdf: readonly Point[];
  greenPdfRgb: RGB;
  projectedFillFractionEstimate: number;
  authorElapsedSeconds: null;
  authorDurationSeconds: null;
}

export interface DemoWizProgressDisplayInput extends DisplayInput {
  mode: 'progress';
  observation: DemoWizProgressObservation;
  /** Only observed adjacent PDF fragments that intersect the fixed crop. */
  context?: readonly { seqno: number; verticesPdf: readonly Point[]; rgb: RGB }[];
}

export interface DemoWizCountdownObservation {
  countdownPhaseRims: number;
  authorFrameTimeSeconds: null;
  crossCenterNativeEdgeUnitsEstimate: Point;
  crossArmLengthsNativePxEstimate: Point;
  crossCompositedRgb: RGB;
  rimsInnerToOuter: readonly {
    innerRadiusNativePxEstimate: number;
    outerRadiusNativePxEstimate: number;
    modalCompositedRgb: RGB;
  }[];
}

export interface DemoWizCountdownDisplayInput extends DisplayInput {
  mode: 'countdown';
  observation: DemoWizCountdownObservation;
  crossWidthsNativePx: Point;
  ringCentersNativePx?: readonly Point[];
}

export type DemoWizInput = DemoWizRecordInput | DemoWizProgressDisplayInput | DemoWizCountdownDisplayInput;

type Role = 'route' | 'progress-fill' | 'arrowhead' | 'arrow-outline' | 'countdown-ring' | 'target' | 'context';
type MarkBase = { id: string; role: Role; opacity: number; seqno?: number };
type PathMark = MarkBase & { kind: 'path'; d: string; stroke: string; strokeWidth: number };
type CircleMark = MarkBase & { kind: 'circle'; center: Point; radius: number; stroke: string; strokeWidth: number };
type PolygonMark = MarkBase & { kind: 'polygon'; points: readonly Point[]; fill: string };

export interface DemoWizGeometry {
  inputKind: DemoWizInput['inputKind'];
  mode: DemoWizInput['mode'];
  state: 'running' | 'complete' | 'awaiting-window' | 'countdown' | 'reached' | 'unknown' | 'source-display';
  viewBox: ViewBox;
  nativeToViewport: Affine | null;
  sourceKey: string | null;
  elapsedSeconds: number | null;
  durationSeconds: number | null;
  progressFraction: number | null;
  displayFraction: number | null;
  remainingSeconds: number | null;
  displayedRingCount: number | null;
  routeLength: number | null;
  progressTip: Point | null;
  opacity: number;
  marks: (PathMark | CircleMark | PolygonMark)[];
}

const countdownSeconds = 3;
// Chromium clamps SVG length values above this limit.
const svgLengthLimit = 33_554_428;

function tuple(values: unknown, length: number): boolean {
  if (!Array.isArray(values) || values.length !== length) return false;
  for (const value of values) {
    if (!Number.isFinite(value)) return false;
  }
  return true;
}

function svgLength(value: number): boolean {
  return Number.isFinite(value) && Math.abs(value) <= svgLengthLimit;
}

function point(value: Point, label: string): Point {
  if (!tuple(value, 2) || !value.every(svgLength)) throw Error(`${label} requires finite SVG coordinates`);
  return [...value];
}

function dimension(value: number, label: string) {
  if (!svgLength(value) || Math.fround(value) <= 0) throw Error(`${label} requires a positive SVG length`);
}

function viewBox(value: ViewBox): ViewBox {
  if (!tuple(value, 4) || !value.every(svgLength) || value[2] <= 2 ** -20 || value[3] <= 2 ** -20
    || !svgLength(value[0] + value[2]) || !svgLength(value[1] + value[3])
    || Math.fround(value[0] + value[2]) <= Math.fround(value[0]) || Math.fround(value[1] + value[3]) <= Math.fround(value[1])) {
    throw Error('Expected a finite SVG viewBox with positive dimensions');
  }
  return [...value];
}

function hex(value: string, label: string) {
  if (typeof value !== 'string' || !/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(value)) throw Error(`${label} requires a hexadecimal RGB color`);
}

function rgb(value: RGB, scale: 1 | 255): string {
  if (!tuple(value, 3) || value.some(channel => channel < 0 || channel > scale || (scale === 255 && !Number.isInteger(channel)))) {
    throw Error('Invalid observed RGB color');
  }
  return `rgb(${value.map(channel => scale === 1 ? channel * 255 : channel).join(',')})`;
}

function freshModel(input: DemoWizInput, box: ViewBox): DemoWizGeometry {
  return {
    inputKind: input.inputKind, mode: input.mode, state: 'unknown', viewBox: viewBox(box),
    nativeToViewport: null, sourceKey: null, elapsedSeconds: null, durationSeconds: null, progressFraction: null, displayFraction: null,
    remainingSeconds: null, displayedRingCount: null, routeLength: null, progressTip: null, opacity: 1, marks: [],
  };
}

const distance = (from: Point, to: Point) => Math.hypot(to[0] - from[0], to[1] - from[1]);
const mix = (from: Point, to: Point, t: number): Point => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
const coordinates = (at: Point) => `${at[0]} ${at[1]}`;

function segmentPoints(start: Point, segment: DemoWizRouteSegment): Point[] {
  const end = point(segment.to, 'Route endpoint');
  switch (segment.kind) {
    case 'line': return [start, end];
    case 'quadratic': return [start, point(segment.control, 'Route control point'), end];
    case 'cubic': return [start, point(segment.control1, 'Route first control point'), point(segment.control2, 'Route second control point'), end];
    default: throw Error('Expected a line, quadratic or cubic route segment');
  }
}

/** Subdivide the Bézier at t while retaining the original curve degree. */
function split(points: readonly Point[], t: number): [Point[], Point[]] {
  const left = [points[0]!];
  const right = [points.at(-1)!];
  let level = points;
  while (level.length > 1) {
    level = level.slice(1).map((value, index) => mix(level[index]!, value, t));
    left.push(level[0]!);
    right.push(level.at(-1)!);
  }
  return [left, right.reverse()];
}

function curveLength(points: readonly Point[], tolerance?: number, depth = 0): number {
  const chord = distance(points[0]!, points.at(-1)!);
  if (points.length === 2) return chord;
  const polygon = points.slice(1).reduce((sum, value, index) => sum + distance(value, points[index]!), 0);
  const error = tolerance ?? Math.max(1e-9, polygon * 1e-8);
  if (polygon - chord <= error || depth === 20) return (polygon + chord) / 2;
  const [left, right] = split(points, .5);
  return curveLength(left, error / 2, depth + 1) + curveLength(right, error / 2, depth + 1);
}

function prefix(points: readonly Point[], length: number, wanted: number): Point[] {
  if (points.length === 2) return [points[0]!, mix(points[0]!, points[1]!, wanted / length)];
  let low = 0;
  let high = 1;
  const tolerance = Math.max(1e-9, length * 1e-8);
  for (let i = 0; i < 44; i++) {
    const middle = (low + high) / 2;
    const [left] = split(points, middle);
    if (curveLength(left, tolerance) < wanted) low = middle;
    else high = middle;
  }
  return split(points, (low + high) / 2)[0];
}

function command(points: readonly Point[]): string {
  const name = points.length === 2 ? 'L' : points.length === 3 ? 'Q' : 'C';
  return `${name} ${points.slice(1).map(coordinates).join(' ')}`;
}

function progressGeometry(input: DemoWizProgressRecordInput): DemoWizGeometry {
  const model = freshModel(input, input.viewBox);
  const { route, timing, style } = input;
  hex(style.trackColor, 'Track');
  hex(style.progressColor, 'Progress');
  dimension(style.trackWidth, 'Track width');
  dimension(style.arrowHeadLength, 'Arrowhead length');
  dimension(style.arrowHeadWidth, 'Arrowhead width');
  if (style.completionFadeSeconds !== undefined && (!Number.isFinite(style.completionFadeSeconds) || style.completionFadeSeconds <= 0)) {
    throw Error('Expected a positive finite completion fade duration');
  }
  if (timing !== null && (!timing || !Number.isFinite(timing.durationSeconds) || timing.durationSeconds <= 0)) {
    throw Error('Expected a positive finite event interval duration');
  }
  if (timing !== null && (!Number.isFinite(timing.elapsedSeconds) || timing.elapsedSeconds < 0)) {
    throw Error('Expected non-negative finite elapsed seconds');
  }
  if (!route || !Array.isArray(route.segments) || !route.segments.length) throw Error('Expected an ordered route');
  const start = point(route.start, 'Route start');
  let end = start;
  const parts: { points: Point[]; length: number }[] = [];
  for (const segment of route.segments as readonly DemoWizRouteSegment[]) {
    if (!segment) throw Error('Missing route segment');
    const points = segmentPoints(end, segment);
    end = points.at(-1)!;
    const length = curveLength(points);
    if (length > 0) parts.push({ points, length });
  }
  const routeLength = parts.reduce((sum, part) => sum + part.length, 0);
  const last = parts.at(-1)?.points;
  if (!last || !Number.isFinite(routeLength) || !parts.some(part => part.points.some(at =>
    Math.fround(at[0]) !== Math.fround(start[0]) || Math.fround(at[1]) !== Math.fround(start[1])))) {
    throw Error('Expected a route with nonzero SVG length');
  }
  const previous = last.slice(0, -1).reverse().find(at => distance(at, end) > 0)!;
  const directionLength = distance(previous, end);
  const dx = (end[0] - previous[0]) / directionLength;
  const dy = (end[1] - previous[1]) / directionLength;
  const base: Point = [end[0] - dx * style.arrowHeadLength, end[1] - dy * style.arrowHeadLength];
  const half = style.arrowHeadWidth / 2;
  const left = point([base[0] + dy * half, base[1] - dx * half], 'Arrowhead');
  const right = point([base[0] - dy * half, base[1] + dx * half], 'Arrowhead');
  const routePath = `M ${coordinates(start)} ${parts.map(part => command(part.points)).join(' ')}`;
  model.routeLength = routeLength;
  const complete = timing !== null && timing.elapsedSeconds >= timing.durationSeconds;
  model.marks.push({ id: 'route', role: 'route', kind: 'path', d: routePath, stroke: style.trackColor, strokeWidth: style.trackWidth, opacity: 1 });
  if (timing !== null) {
    const { elapsedSeconds, durationSeconds } = timing;
    model.state = complete ? 'complete' : 'running';
    model.elapsedSeconds = elapsedSeconds;
    model.durationSeconds = durationSeconds;
    const fraction = complete ? 1 : elapsedSeconds === 0 ? 0 : Math.max(Number.MIN_VALUE, elapsedSeconds / durationSeconds);
    model.progressFraction = fraction;
    model.progressTip = [...start];
    if (complete && style.completionFadeSeconds !== undefined) {
      model.opacity = Math.max(0, 1 - (elapsedSeconds - durationSeconds) / style.completionFadeSeconds);
    }
    if (fraction > 0) {
      let remaining = Math.max(Number.MIN_VALUE, fraction * routeLength);
      const active: string[] = [];
      for (const part of parts) {
        const takeAll = complete || remaining >= part.length;
        const points = takeAll ? part.points : prefix(part.points, part.length, remaining);
        active.push(command(points));
        model.progressTip = [...points.at(-1)!];
        remaining -= part.length;
        if (!complete && remaining <= 0) break;
      }
      model.marks.push({
        id: 'progress', role: 'progress-fill', kind: 'path', d: `M ${coordinates(start)} ${active.join(' ')}`,
        stroke: style.progressColor, strokeWidth: style.trackWidth, opacity: 1,
      });
    }
  }
  model.marks.push({
    id: 'arrowhead', role: 'arrowhead', kind: 'path', d: `M ${coordinates(left)} L ${coordinates(end)} L ${coordinates(right)}`,
    stroke: complete ? style.progressColor : style.trackColor, strokeWidth: style.trackWidth, opacity: 1,
  });
  return model;
}

function targetCross(center: Point, lengths: Point, widths: Point, fill: string): PolygonMark {
  const [x, y] = center;
  const [horizontal, vertical] = point(lengths, 'Cross lengths');
  const [horizontalWidth, verticalWidth] = point(widths, 'Cross widths');
  if (horizontalWidth <= 0 || verticalWidth <= 0 || horizontal <= verticalWidth || vertical <= horizontalWidth) {
    throw Error('Invalid target cross dimensions');
  }
  const [xl, xlMid, xrMid, xr] = [x - horizontal / 2, x - verticalWidth / 2, x + verticalWidth / 2, x + horizontal / 2];
  const [yt, ytMid, ybMid, yb] = [y - vertical / 2, y - horizontalWidth / 2, y + horizontalWidth / 2, y + vertical / 2];
  if (Math.fround(xlMid) >= Math.fround(xrMid) || Math.fround(ytMid) >= Math.fround(ybMid)) throw Error('Target cross collapses in SVG');
  const vertices: Point[] = [[xlMid, yt], [xrMid, yt], [xrMid, ytMid], [xr, ytMid], [xr, ybMid], [xrMid, ybMid],
    [xrMid, yb], [xlMid, yb], [xlMid, ybMid], [xl, ybMid], [xl, ytMid], [xlMid, ytMid]];
  return { id: 'target', role: 'target', kind: 'polygon', points: vertices.map(at => point(at, 'Cross vertex')), fill, opacity: 1 };
}

function circleRing(center: Point, radius: number, width: number, color: string, opacity: number, index: number): CircleMark {
  dimension(radius, 'Ring radius');
  dimension(width, 'Ring width');
  if (radius <= width / 2 || ![center[0] - radius - width / 2, center[0] + radius + width / 2,
    center[1] - radius - width / 2, center[1] + radius + width / 2].every(svgLength)) throw Error('Invalid SVG ring extent');
  return { id: `ring-${index + 1}`, role: 'countdown-ring', kind: 'circle', center: [...center], radius, stroke: color, strokeWidth: width, opacity };
}

function countdownGeometry(input: DemoWizCountdownRecordInput): DemoWizGeometry {
  const model = freshModel(input, input.viewBox);
  const { remainingSeconds, style } = input;
  const center = point(input.target, 'Countdown target');
  if (remainingSeconds !== null && (!Number.isFinite(remainingSeconds) || remainingSeconds < 0)) {
    throw Error('Expected non-negative finite remaining seconds or null');
  }
  hex(style.ringColor, 'Ring');
  hex(style.targetColor, 'Target');
  dimension(style.ringWidth, 'Ring width');
  const radii = style.ringRadii;
  if (!tuple(radii, countdownSeconds) || radii[0] <= style.ringWidth / 2
    || radii.some((r, i) => !svgLength(r) || (i > 0 && r - radii[i - 1]! <= style.ringWidth))) {
    throw Error('Expected three increasing countdown radii with room for each rim');
  }
  const target = targetCross(center, style.crossArmLengths, [style.crossWidth, style.crossWidth], style.targetColor);
  const rings = radii.map((radius, index) => circleRing(center, radius, style.ringWidth, style.ringColor, 1, index));
  if (remainingSeconds !== null) {
    model.remainingSeconds = remainingSeconds;
    model.state = remainingSeconds > countdownSeconds ? 'awaiting-window' : remainingSeconds === 0 ? 'reached' : 'countdown';
    model.displayedRingCount = model.state === 'countdown' ? Math.ceil(remainingSeconds) : 0;
    model.marks.push(...rings.slice(0, model.displayedRingCount).map((ring, index) => ({ ...ring, opacity: Math.min(1, remainingSeconds - index) })));
  }
  model.marks.push(target);
  return model;
}

function validateMappedPoint([a, b, c, d, e, f]: Affine, [x, y]: Point, radius = 0) {
  const tx = a * x + c * y + e;
  const ty = b * x + d * y + f;
  const spanX = radius * Math.hypot(a, c);
  const spanY = radius * Math.hypot(b, d);
  if (![tx - spanX, tx + spanX, ty - spanY, ty + spanY].every(svgLength)) {
    throw Error('Source affine must map each observed SVG mark into finite SVG coordinates');
  }
}

function displayGeometry(input: DemoWizProgressDisplayInput | DemoWizCountdownDisplayInput): DemoWizGeometry {
  const { sourceViewport, sourceKey } = input;
  const model = freshModel(input, sourceViewport.viewBox);
  const affine = sourceViewport.nativeToViewport;
  if (!tuple(affine, 6)) throw Error('Expected a finite source affine');
  const roundedAffine = affine.map(Math.fround);
  const [a, b, c, d] = roundedAffine;
  if (!roundedAffine.every(Number.isFinite) || affine[0] * affine[3] === affine[1] * affine[2]
    || a * d === b * c) throw Error('Expected a finite, non-singular source affine in SVG');
  if (typeof sourceKey !== 'string' || !sourceKey.trim()) throw Error('Expected a source case key');
  model.sourceKey = sourceKey;
  model.nativeToViewport = [...affine];
  model.state = 'source-display';
  if (input.mode === 'progress') {
    const observed = input.observation;
    const fraction = observed.projectedFillFractionEstimate;
    if (!Number.isFinite(fraction) || fraction < 0 || fraction > 1) throw Error('Invalid observed visible fill fraction');
    model.displayFraction = fraction;
    const seqnos = new Set<number>();
    function polygon(role: Role, seqno: number, vertices: readonly Point[], fill: string): PolygonMark {
      if (!Number.isSafeInteger(seqno) || seqno < 0 || seqnos.has(seqno)) throw Error('Expected distinct source paint sequence numbers');
      seqnos.add(seqno);
      if (!Array.isArray(vertices) || vertices.length < 3) throw Error('Expected observed polygon vertices');
      const points = vertices.map(vertex => point(vertex, 'Source polygon vertex'));
      return { id: `${role}-${seqno}`, role, kind: 'polygon', points, fill, seqno, opacity: 1 };
    }
    model.marks = [polygon('progress-fill', observed.greenSeqno, observed.greenVerticesPdf, rgb(observed.greenPdfRgb, 1)),
      polygon('arrow-outline', observed.outlineSeqno, observed.outlineVerticesPdf, 'rgb(0,0,0)'),
      ...(input.context ?? []).map(mark => polygon('context', mark.seqno, mark.verticesPdf, rgb(mark.rgb, 1)))];
    model.marks.sort((left, right) => left.seqno! - right.seqno!);
  } else {
    const observed = input.observation;
    const center = point(observed.crossCenterNativeEdgeUnitsEstimate, 'Observed cross center');
    const radii = observed.rimsInnerToOuter;
    if (!Array.isArray(radii) || radii.length > countdownSeconds || radii.length !== observed.countdownPhaseRims
      || (input.ringCentersNativePx && input.ringCentersNativePx.length !== radii.length)) {
      throw Error('Observed countdown ring count does not match its rim observations');
    }
    model.displayedRingCount = radii.length;
    let previousOuter = 0;
    for (const [index, rim] of radii.entries()) {
      const inner = rim.innerRadiusNativePxEstimate;
      const outer = rim.outerRadiusNativePxEstimate;
      if (!svgLength(inner) || !svgLength(outer) || inner <= previousOuter || outer <= inner) throw Error('Invalid observed rim radii');
      previousOuter = outer;
      const ringCenter = input.ringCentersNativePx ? point(input.ringCentersNativePx[index]!, 'Observed rim center') : center;
      model.marks.push(circleRing(ringCenter, (inner + outer) / 2, outer - inner, rgb(rim.modalCompositedRgb, 255), 1, index));
    }
    model.marks.push(targetCross(center, observed.crossArmLengthsNativePxEstimate, input.crossWidthsNativePx, rgb(observed.crossCompositedRgb, 255)));
  }
  for (const mark of model.marks) {
    if (mark.kind === 'circle') validateMappedPoint(affine, mark.center, mark.radius + mark.strokeWidth / 2);
    if (mark.kind === 'polygon') mark.points.forEach(vertex => validateMappedPoint(affine, vertex));
  }
  return model;
}

export function demoWizGeometry(input: DemoWizInput): DemoWizGeometry {
  if (!input || (input.mode !== 'progress' && input.mode !== 'countdown')) throw Error('Expected a DemoWiz progress or countdown input');
  if (input.inputKind === 'display-proxy') return displayGeometry(input);
  if (input.inputKind === 'record') return input.mode === 'progress' ? progressGeometry(input) : countdownGeometry(input);
  throw Error('Expected a DemoWiz record or a display proxy');
}

function copySegment(segment: DemoWizRouteSegment): DemoWizRouteSegment {
  const to: Point = [...segment.to];
  switch (segment.kind) {
    case 'line': return { kind: 'line', to };
    case 'quadratic': return { kind: 'quadratic', control: [...segment.control], to };
    case 'cubic': return { kind: 'cubic', control1: [...segment.control1], control2: [...segment.control2], to };
  }
}

/** Build an independent record with only caller-provided timing and layout. */
export function demoWizWithRecord(_input: DemoWizInput, record: DemoWizRecord): DemoWizRecordInput {
  if (!record || (record.mode !== 'progress' && record.mode !== 'countdown')) {
    throw Error('Expected a DemoWiz progress or countdown record');
  }
  if (record.mode === 'progress') {
    const { trackColor, progressColor, trackWidth, arrowHeadLength, arrowHeadWidth, completionFadeSeconds } = record.style;
    const timing = record.timing === null ? null : { elapsedSeconds: record.timing.elapsedSeconds, durationSeconds: record.timing.durationSeconds };
    return {
      inputKind: 'record', mode: 'progress', viewBox: [...record.viewBox], timing,
      route: { start: [...record.route.start], segments: record.route.segments.map(copySegment) },
      style: { trackColor, progressColor, trackWidth, arrowHeadLength, arrowHeadWidth,
        ...(completionFadeSeconds === undefined ? {} : { completionFadeSeconds }) },
    };
  }
  const { ringRadii, ringWidth, ringColor, crossArmLengths, crossWidth, targetColor } = record.style;
  return {
    inputKind: 'record', mode: 'countdown', viewBox: [...record.viewBox], target: [...record.target], remainingSeconds: record.remainingSeconds,
    style: { ringRadii: [...ringRadii], ringWidth, ringColor, crossArmLengths: [...crossArmLengths], crossWidth, targetColor },
  };
}
