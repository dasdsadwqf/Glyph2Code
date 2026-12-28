import type {DemoWizRouteSegment} from '../_shared/demowiz-timing.ts';

type Point = readonly [number, number];
type GuideKind = 'far' | 'near' | 'same-location';
type EventKind = 'click' | 'double-click' | 'drag' | 'scroll';

export type DemoWizActionRecord =
  | {kind: 'click' | 'double-click'; at: Point | null; timestamp?: number | null}
  | {kind: 'scroll'; at: Point | null; delta: Point | null; timestamp?: number | null}
  | {kind: 'drag'; from: Point | null; to: Point | null; timestamp?: number | null}
  | {kind: 'guide'; from: Point | null; to: Point | null; timestamp?: number | null; nextTimestamp?: number | null};

export type DemoWizActionOptions = {
  frame: Point;
  /** Positions are in viewport pixels. This factor sizes the published event-pixel primitives. */
  pixelsPerEventUnit?: number;
  guideThresholds?: {sameDistance: number; farDistance: number};
  sameLoopDirection?: Point;
};

type ShapeRole = 'target-ring' | 'target-cross' | 'drag-origin' | 'event-arrow' | 'motion-guide' | 'figure-marker';
type Ring = {center: Point; radius: number; width: number};
type Cross = {center: Point; halfLengths: Point; widths: Point};
type EventArrow = {
  start: Point; tip: Point; shaftWidth: number; headLength: number; headWidth: number;
  origin?: {center: Point; radius: number; color: string};
};
type SourceOutline = {start: Point; segments: readonly DemoWizRouteSegment[]; closed: boolean};
type FigureMarker = {letter: 'A' | 'B' | 'C'; center: Point; radii: Point; strokeWidth: number; baseline?: Point; fontSize?: number};
type SourceDesign =
  | {kind: 'click' | 'double-click'; rings: readonly Ring[]; cross: Cross; color: string}
  | ({kind: 'drag' | 'scroll'; color: string} & EventArrow)
  | {kind: 'guide'; guideKind: GuideKind; displayFrom: Point; displayTo: Point; color: string; width: number;
    outlines: readonly SourceOutline[]; marker?: FigureMarker};

export interface DemoWizActionSource {
  inputKind: 'source'; sourceKey: string; frame: Point; design: SourceDesign;
}

type RawInput = {inputKind: 'raw'; record: DemoWizActionRecord; options: DemoWizActionOptions};
export type DemoWizActionInput = DemoWizActionSource | RawInput;

type Mark =
  | ({kind: 'circle'; role: ShapeRole; fill: string; stroke: string} & Ring)
  | {kind: 'line'; role: ShapeRole; from: Point; to: Point; stroke: string; width: number}
  | {kind: 'polygon'; role: ShapeRole; points: string; fill: string; stroke: string; width: number}
  | {kind: 'path'; role: ShapeRole; d: string; stroke: string; width: number}
  | {kind: 'ellipse'; role: 'figure-marker'; center: Point; radii: Point; stroke: string; width: number}
  | {kind: 'text'; role: 'figure-marker'; text: string; baseline: Point; fontSize: number};

const EVENT_COLORS: Record<EventKind, string> = {click: '#c65e5f', 'double-click': '#65964c', drag: '#d99a3a', scroll: '#f0e845'};
const add = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1]];
const sub = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];
const mul = (a: Point, amount: number): Point => [a[0] * amount, a[1] * amount];
const perpendicular = ([x, y]: Point): Point => [-y, x];
const length = (point: Point) => Math.hypot(...point);
const unit = (value: Point): Point => {
  const d = length(value);
  return d ? mul(value, 1 / d) : [0, 0];
};

function finite(number: number, field: string, lo = -1e5, hi = 1e5) {
  if (!Number.isFinite(number) || number < lo || number > hi) throw new Error(field + ' must be finite and in range');
  return number;
}

function point(value: Point, field: string): Point {
  if (!Array.isArray(value) || value.length !== 2) throw new Error(field + ' must have two finite coordinates');
  return [finite(value[0], field), finite(value[1], field)];
}

function optionalPoint(value: Point | null, field: string) {
  return value === null ? null : point(value, field);
}

function positive(number: number, field: string) { return finite(number, field, 1e-8, 1e4); }

function readFrame(frame: Point) {
  const [w, h] = point(frame, 'frame');
  return [positive(w, 'frame width'), positive(h, 'frame height')] as const;
}

function rgb(color: string) {
  if (typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color)) throw new Error('Invalid color');
  return color;
}

function readTime(time: number | null | undefined) {
  return time === null || time === undefined ? null : finite(time, 'timestamp', 0, 1e12);
}

function checkedRecord(record: DemoWizActionRecord): DemoWizActionRecord {
  const timestamp = readTime(record.timestamp);
  switch (record.kind) {
    case 'click':
    case 'double-click': return {kind: record.kind, at: optionalPoint(record.at, 'click point'), timestamp};
    case 'scroll': return {kind: record.kind, at: optionalPoint(record.at, 'scroll point'), delta: optionalPoint(record.delta, 'scroll delta'), timestamp};
    case 'drag': return {kind: record.kind, from: optionalPoint(record.from, 'drag start'), to: optionalPoint(record.to, 'drag tip'), timestamp};
    case 'guide': {
      const nextTimestamp = readTime(record.nextTimestamp);
      if (timestamp !== null && nextTimestamp !== null && nextTimestamp < timestamp) throw new Error('Invalid next timestamp');
      return {kind: record.kind, from: optionalPoint(record.from, 'previous event point'), to: optionalPoint(record.to, 'next event point'),
        timestamp, nextTimestamp};
    }
    default: throw new Error('Invalid action kind');
  }
}

export function demoWizActionFromRecord(record: DemoWizActionRecord, options: DemoWizActionOptions): RawInput {
  const thresholds = options.guideThresholds;
  if (record.kind === 'guide' && !thresholds) throw new Error('Guide thresholds are required');
  if (thresholds) {
    finite(thresholds.sameDistance, 'same distance', 0);
    finite(thresholds.farDistance, 'far distance', 1e-8);
    if (thresholds.farDistance <= thresholds.sameDistance) throw new Error('Guide thresholds must increase');
  }
  const sameLoopDirection = point(options.sameLoopDirection ?? [1, 0], 'same-location direction');
  if (length(sameLoopDirection) === 0) throw new Error('The same-location direction must be nonzero');
  return {inputKind: 'raw', record: checkedRecord(record), options: {frame: readFrame(options.frame),
    pixelsPerEventUnit: positive(options.pixelsPerEventUnit ?? 1, 'event unit scale'),
    guideThresholds: thresholds && {...thresholds}, sameLoopDirection}};
}

function fmt(p: Point) { return p.map(value => +finite(value, 'rendered point').toFixed(3)).join(','); }
function circle(center: Point, radius: number, fill: string, stroke: string, width: number, role: ShapeRole): Mark {
  return {kind: 'circle', center, radius, fill, stroke, width, role};
}

function targetMarks(rings: readonly Ring[], cross: Cross, color: string) {
  const [cx, cy] = point(cross.center, 'cross center');
  const [xArm, yArm] = point(cross.halfLengths, 'cross arms').map(x => positive(x, 'cross arm'));
  const [xWidth, yWidth] = point(cross.widths, 'cross widths').map(x => positive(x, 'cross width'));
  const marks: Mark[] = rings.map(ring => circle(point(ring.center, 'ring center'), positive(ring.radius, 'ring radius'),
    'none', color, positive(ring.width, 'ring width'), 'target-ring'));
  marks.push({kind: 'line', role: 'target-cross', from: [cx - xArm, cy], to: [cx + xArm, cy], stroke: color, width: xWidth},
    {kind: 'line', role: 'target-cross', from: [cx, cy - yArm], to: [cx, cy + yArm], stroke: color, width: yWidth});
  return marks;
}

function eventArrow(arrow: EventArrow, color: string): Mark[] {
  const start = point(arrow.start, 'arrow start');
  const tip = point(arrow.tip, 'arrow tip');
  const delta = sub(tip, start);
  const distance = length(delta);
  if (!distance) throw new Error('Arrow must have positive length');
  const u = unit(delta), n = perpendicular(u);
  const halfShaft = positive(arrow.shaftWidth, 'shaft width') / 2;
  const halfHead = positive(arrow.headWidth, 'head width') / 2;
  if (halfHead < halfShaft) throw new Error('The arrowhead must be wider than its shaft');
  const base = sub(tip, mul(u, Math.min(distance, positive(arrow.headLength, 'head length'))));
  const offset = (p: Point, width: number) => add(p, mul(n, width));
  const body = [offset(start, -halfShaft), offset(base, -halfShaft), offset(base, -halfHead), tip,
    offset(base, halfHead), offset(base, halfShaft), offset(start, halfShaft)];
  const shapes: Mark[] = [{kind: 'polygon', role: 'event-arrow', points: body.map(fmt).join(' '), fill: color, stroke: 'none', width: 0}];
  if (arrow.origin) {
    const origin = arrow.origin;
    shapes.push(circle(point(origin.center, 'origin center'), positive(origin.radius, 'origin radius'), rgb(origin.color), 'none', 0, 'drag-origin'));
  }
  return shapes;
}

function sourceOutline({start, segments, closed}: SourceOutline) {
  if (!Array.isArray(segments) || !segments.length || segments.length > 48) throw new Error('Invalid guide outline segments');
  if (typeof closed !== 'boolean') throw new Error('Guide outline closure must be explicit');
  const paths = segments.map(segment => {
    const to = fmt(point(segment.to, 'guide endpoint'));
    if (segment.kind === 'line') return 'L ' + to;
    if (segment.kind === 'quadratic') return 'Q ' + fmt(point(segment.control, 'guide control')) + ' ' + to;
    if (segment.kind === 'cubic') return 'C ' + fmt(point(segment.control1, 'guide control')) + ' ' + fmt(point(segment.control2, 'guide control')) + ' ' + to;
    throw new Error('Invalid guide outline segment');
  });
  return 'M ' + fmt(point(start, 'guide start')) + ' ' + paths.join(' ') + (closed ? ' Z' : '');
}

function markerMarks(marker?: FigureMarker): Mark[] {
  if (!marker) return [];
  if (!['A', 'B', 'C'].includes(marker.letter)) throw new Error('Invalid figure letter');
  const marks: Mark[] = [{kind: 'ellipse', role: 'figure-marker', center: point(marker.center, 'marker center'),
    radii: point(marker.radii, 'marker radii'), stroke: '#000000', width: positive(marker.strokeWidth, 'marker stroke width')}];
  if (marker.baseline) marks.push({kind: 'text', role: 'figure-marker', text: marker.letter,
    baseline: point(marker.baseline, 'marker baseline'), fontSize: positive(marker.fontSize ?? 24, 'marker size')});
  return marks;
}

function cubics(a: Point, b: Point, c: Point, d: Point) {
  return Array.from({length: 33}, (_, i) => {
    const t = i / 32, inv = 1 - t;
    return add(add(mul(a, inv ** 3), mul(b, 3 * inv * inv * t)), add(mul(c, 3 * inv * t * t), mul(d, t ** 3)));
  });
}

function motionGuide(from: Point, to: Point, kind: GuideKind, scale: number, loop: Point): Mark[] {
  const motion = sub(to, from);
  const distance = length(motion);
  const u = unit(distance ? motion : loop);
  const n = perpendicular(u);
  const bend = kind === 'near' ? distance * .38 : 0;
  const loopRadius = 27 * scale;
  const line = kind === 'same-location'
    ? cubics(from, add(add(from, mul(n, loopRadius)), mul(u, -loopRadius)), add(add(to, mul(n, loopRadius)), mul(u, loopRadius)), to)
    : cubics(from, add(add(from, mul(u, distance / 3)), mul(n, bend)), add(add(to, mul(u, -distance / 3)), mul(n, bend * .6)), to);
  const end = line[line.length - 1];
  const available = line.slice(1).reduce((sum, p, i) => sum + length(sub(p, line[i])), 0);
  const desiredHead = Math.min(kind === 'same-location' ? 13 * scale : 22 * scale, available * .38);
  let neckIndex = line.length - 2, ruler = 0;
  while (neckIndex > 1 && ruler + length(sub(line[neckIndex + 1], line[neckIndex])) < desiredHead) {
    ruler += length(sub(line[neckIndex + 1], line[neckIndex]));
    neckIndex--;
  }
  const neck = line[neckIndex];
  const headNormal = perpendicular(unit(sub(end, neck)));
  const shaftHalf = Math.min(5 * scale, available * .09);
  const headHalf = Math.min(12 * scale, available * .24);
  const rails = line.slice(0, neckIndex + 1).map((p, i) => {
    const tangent = unit(sub(line[i + 1], line[Math.max(0, i - 1)]));
    const off = mul(perpendicular(tangent), shaftHalf * (.38 + .62 * i / neckIndex));
    return [add(p, off), sub(p, off)] as const;
  });
  const face = [...rails.map(pair => pair[0]), add(neck, mul(headNormal, headHalf)), end,
    sub(neck, mul(headNormal, headHalf)), ...rails.map(pair => pair[1]).reverse()];
  return [{kind: 'polygon', role: 'motion-guide', points: face.map(fmt).join(' '), fill: '#ffffff', stroke: '#080909', width: 2.1 * scale}];
}

export function demoWizActionGeometry(input: DemoWizActionInput) {
  if (input.inputKind === 'source') {
    if (typeof input.sourceKey !== 'string' || !input.sourceKey.trim()) throw new Error('Invalid source identity');
    const {design} = input;
    const frame = readFrame(input.frame);
    const color = rgb(design.color);
    const common = {inputKind: input.inputKind, sourceKey: input.sourceKey, frame, actionKind: design.kind,
      state: 'source-display' as const, timestamp: null, nextTimestamp: null, delta: null, distance: null, guideKind: null};
    switch (design.kind) {
      case 'click':
      case 'double-click':
        if (design.rings.length !== (design.kind === 'click' ? 1 : 2)) throw new Error('Incorrect number of observed rings');
        return {...common, renderedTip: point(design.cross.center, 'cross center'), marks: targetMarks(design.rings, design.cross, color)};
      case 'drag':
      case 'scroll':
        return {...common, renderedTip: point(design.tip, 'arrow tip'), marks: eventArrow(design, color)};
      case 'guide': {
        if (!['far', 'near', 'same-location'].includes(design.guideKind)) throw new Error('Invalid guide kind');
        point(design.displayFrom, 'guide start');
        const width = positive(design.width, 'guide stroke');
        if (design.outlines.length < 1 || design.outlines.length > 3) throw new Error('Invalid guide outlines');
        const paths: Mark[] = design.outlines.map(outline => ({kind: 'path', role: 'motion-guide', d: sourceOutline(outline), stroke: color, width}));
        return {...common, renderedTip: point(design.displayTo, 'guide tip'), guideKind: design.guideKind, marks: [...paths, ...markerMarks(design.marker)]};
      }
      default: throw new Error('Invalid source action');
    }
  }
  if (input.inputKind !== 'raw') throw new Error('Invalid input kind');
  const {record, options} = demoWizActionFromRecord(input.record, input.options);
  const common = {inputKind: input.inputKind, sourceKey: null, frame: options.frame, actionKind: record.kind,
    timestamp: record.timestamp ?? null, nextTimestamp: record.kind === 'guide' ? record.nextTimestamp ?? null : null,
    guideKind: null, delta: null, distance: null, renderedTip: null, marks: [] as Mark[]};
  const scale = options.pixelsPerEventUnit ?? 1;
  switch (record.kind) {
    case 'click':
    case 'double-click': {
      if (record.at === null) return {...common, state: 'unknown' as const};
      const radii = record.kind === 'click' ? [20] : [20, 15.6];
      const rings = radii.map((radius, i) => ({center: record.at!, radius: radius * scale, width: (i ? 1.35 : 3.4) * scale}));
      return {...common, state: 'ready' as const, renderedTip: record.at, marks: targetMarks(rings,
        {center: record.at, halfLengths: [6.5 * scale, 6.5 * scale], widths: [1.45 * scale, 1.45 * scale]}, EVENT_COLORS[record.kind])};
    }
    case 'scroll':
    case 'drag': {
      const start = record.kind === 'scroll' ? record.at : record.from;
      const delta = record.kind === 'scroll' ? record.delta : record.to && record.from ? sub(record.to, record.from) : null;
      if (!start || !delta) return {...common, state: 'unknown' as const};
      const distance = length(delta);
      if (!distance) return {...common, distance, delta, state: 'zero-motion' as const};
      const scroll = record.kind === 'scroll';
      const tip = scroll ? add(start, mul(unit(delta), 80 * scale)) : record.to!;
      const marks = eventArrow({start, tip, shaftWidth: 4 * scale, headLength: (scroll ? 29 : 18) * scale,
        headWidth: (scroll ? 34 : 25) * scale,
        origin: scroll ? undefined : {center: start, radius: 6 * scale, color: '#ad6435'}}, EVENT_COLORS[record.kind]);
      return {...common, state: 'ready' as const, distance, delta, renderedTip: point(tip, 'rendered arrow tip'), marks};
    }
    case 'guide': {
      if (!record.from || !record.to) return {...common, state: 'unknown' as const};
      const delta = sub(record.to, record.from);
      const distance = length(delta);
      const {sameDistance, farDistance} = options.guideThresholds!;
      const guideKind: GuideKind = distance <= sameDistance ? 'same-location' : distance >= farDistance ? 'far' : 'near';
      return {...common, state: 'ready' as const, distance, delta, guideKind, renderedTip: record.to,
        marks: motionGuide(record.from, record.to, guideKind, scale, options.sameLoopDirection ?? [1, 0])};
    }
  }
}

export type DemoWizActionGeometry = ReturnType<typeof demoWizActionGeometry>;
