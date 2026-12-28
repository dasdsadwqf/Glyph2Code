import { assignmentGeometry, clickstreamGeometry, dropoutPalette, type DropoutAssignment } from '../_shared/dropout.ts';
import { annularPath } from '../_shared/smartadp.ts';

type Pair = readonly [number, number];
type Counts = readonly [number, number, number, number];
type Transform = readonly [number, number, number, number];
type Mode = 'video' | 'bars' | 'donut';
type EventKind = 'play' | 'pause' | 'rewatch' | 'skip';

interface MarkRect {
  x: number; y: number; width: number; height: number; fill: string;
  stroke?: string; strokeWidth?: number;
  role: 'watched-interval' | 'confidence-background' | 'click-count' | 'assignment-box';
  channel?: number;
}

interface MarkLine {
  points: readonly Pair[]; stroke: string; width: number; dash?: string;
  role: 'click-event' | 'assignment-mean' | 'publication-context';
}

interface MarkCircle {
  center: Pair; radius: number; fill: string;
}

interface Donut {
  center: Pair;
  outerRadius: number;
  innerRadius: number;
  clickShares: Counts;
  assignment: DropoutAssignment | null;
  scoreWidth: number;
  scoreDotRadius: number;
}

interface Layers {
  rects: readonly MarkRect[];
  lines: readonly MarkLine[];
  contextDots: readonly MarkCircle[];
  contextText: readonly { at: Pair; text: string; size: number }[];
  donut: Donut | null;
}

interface AggregateRecord {
  clickCounts: Counts | null;
  averageWatchedVideos: number | null;
  assignment: { mean: number; standardDeviation: number } | null;
}

type RecordInput = { inputKind: 'record' } & (
  | { mode: 'video'; record: {
    durationSeconds: number;
    watchedSegments: readonly Pair[];
    events: readonly { kind: EventKind; timestampSeconds: number; targetSeconds?: number }[];
  } }
  | { mode: 'bars'; record: AggregateRecord & { confidence: number | null }; scales: {
    maxWatchedVideos: number; maxClickCount: number;
  } }
  | { mode: 'donut'; record: AggregateRecord & { watchedVideoDeviation: number | null };
    scales: { maxWatchedVideos: number } }
);

export type DropoutStudyInput = { frame: Pair } & (RecordInput | {
  inputKind: 'display-proxy';
  mode: Mode;
  sourceKey: string;
  record: null;
  display: Layers & { transform: Transform };
});

const eventKinds = ['play', 'pause', 'rewatch', 'skip'] as const;
const empty: Layers = { rects: [], lines: [], contextDots: [], contextText: [], donut: null };

function bounded(value: number, min: number, max: number, field: string) {
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new RangeError(`Invalid ${field}`);
  }
}

function optional(value: number | null, max: number, field: string) {
  if (value !== null) bounded(value, 0, max, field);
}

function frameSize(frame: Pair) {
  if (!Array.isArray(frame) || frame.length !== 2) throw new RangeError('Invalid frame');
  frame.forEach(n => bounded(n, 40, 4096, 'frame'));
}

function stroke(points: readonly Pair[], color: string, width: number, role: MarkLine['role']): MarkLine {
  return { points, stroke: color, width, role };
}

function videoLayers(data: Extract<RecordInput, { mode: 'video' }> & { frame: Pair }): Layers {
  const { durationSeconds, watchedSegments, events } = data.record;
  bounded(durationSeconds, Number.EPSILON, 1e8, 'video duration');
  if (!Array.isArray(watchedSegments) || watchedSegments.length > 1500 ||
      !Array.isArray(events) || events.length > 2500) throw new RangeError('Invalid video observations');
  const [width, height] = data.frame;
  const pad = width * .04;
  const xpos = (value: number) => pad + (width - 2 * pad) * value / durationSeconds;
  const top = height * .13, visualHeight = height * .68;
  const rects = watchedSegments.map((interval): MarkRect => {
    if (!Array.isArray(interval) || interval.length !== 2) throw new RangeError('Invalid watched interval');
    const [from, to] = interval;
    bounded(from, 0, durationSeconds, 'watched interval start');
    bounded(to, from + Number.EPSILON, durationSeconds, 'watched interval end');
    if (from >= to) throw new RangeError('Invalid watched interval');
    return { role: 'watched-interval', x: xpos(from), y: top, width: xpos(to) - xpos(from),
      height: visualHeight, fill: dropoutPalette[0] };
  });
  const lines = events.map(event => {
    bounded(event.timestampSeconds, 0, durationSeconds, 'click timestamp');
    if (event.targetSeconds !== undefined) bounded(event.targetSeconds, 0, durationSeconds, 'click target');
    const channel = eventKinds.indexOf(event.kind);
    if (channel < 0) throw new RangeError('Invalid click type');
    return stroke([[xpos(event.timestampSeconds), top + visualHeight],
      [xpos(event.targetSeconds ?? event.timestampSeconds), top]], dropoutPalette[channel]!, 2, 'click-event');
  });
  return { ...empty, rects, lines };
}

function checkAggregate(record: AggregateRecord, maxWatched: number, maxClicks = 1e9) {
  bounded(maxWatched, Number.EPSILON, 1e8, 'watched video scale');
  optional(record.averageWatchedVideos, maxWatched, 'watched video mean');
  if (record.clickCounts !== null && (!Array.isArray(record.clickCounts) || record.clickCounts.length !== 4 ||
      record.clickCounts.some(n => !Number.isSafeInteger(n) || n < 0 || n > maxClicks))) {
    throw new RangeError('Invalid click counts');
  }
  if (record.assignment !== null) {
    bounded(record.assignment.mean, 0, 1, 'assignment mean');
    bounded(record.assignment.standardDeviation, 0, 1, 'assignment standard deviation');
  }
}

function barLayers(data: Extract<RecordInput, { mode: 'bars' }> & { frame: Pair }): Layers {
  const { record, scales } = data;
  const { maxWatchedVideos, maxClickCount } = scales;
  bounded(maxClickCount, 1, 1e9, 'click-count scale');
  checkAggregate(record, maxWatchedVideos, maxClickCount);
  optional(record.confidence, 1, 'confidence');
  const [width, height] = data.frame;
  const left = width * .07, top = height * .12, chartHeight = height * .75;
  const chartWidth = width * .66 * (record.averageWatchedVideos ?? 0) / maxWatchedVideos;
  const rects: MarkRect[] = [];
  const lines: MarkLine[] = [];
  if (chartWidth > 0 && record.confidence !== null) {
    const gray = Math.round(243 - 124 * record.confidence);
    rects.push({ role: 'confidence-background', x: left, y: top, width: chartWidth, height: chartHeight,
      fill: `rgb(${gray},${gray},${gray})`, stroke: '#eeeeee', strokeWidth: 1 });
  }
  if (chartWidth > 0) {
    record.clickCounts?.forEach((count, channel) => {
      const barHeight = chartHeight * count / maxClickCount;
      rects.push({ role: 'click-count', channel,
        x: left + chartWidth / 4 * channel, y: top + chartHeight - barHeight,
        width: chartWidth / 4, height: barHeight, fill: dropoutPalette[channel]!,
        stroke: '#eeeeee', strokeWidth: .65 });
    });
  }
  if (record.assignment) {
    const { mean, standardDeviation } = record.assignment;
    const ymin = top + chartHeight * (1 - Math.min(1, mean + standardDeviation));
    const ymax = top + chartHeight * (1 - Math.max(0, mean - standardDeviation));
    const yc = top + chartHeight * (1 - mean), x = width * .80, boxWidth = width * .15;
    rects.push({ role: 'assignment-box', x, y: ymin, width: boxWidth, height: ymax - ymin,
      fill: 'white', stroke: '#333333', strokeWidth: 1.8 });
    lines.push(stroke([[x, yc], [x + boxWidth, yc]], '#333333', 1.8, 'assignment-mean'));
  }
  return { ...empty, rects, lines };
}

function donutLayers(data: Extract<RecordInput, { mode: 'donut' }> & { frame: Pair }): Layers {
  const { record, scales, frame } = data;
  const { maxWatchedVideos } = scales;
  checkAggregate(record, maxWatchedVideos);
  optional(record.watchedVideoDeviation, maxWatchedVideos, 'watched video deviation');
  const [width, height] = frame;
  const radius = Math.min(width, height) * .35;
  const outerRadius = radius * (record.averageWatchedVideos ?? 0) / maxWatchedVideos;
  const innerRadius = record.watchedVideoDeviation === null
    ? outerRadius : radius * record.watchedVideoDeviation / maxWatchedVideos;
  const assignment = record.assignment && {
    radius: Math.max(outerRadius + 8, radius * .66), mean: record.assignment.mean,
    lowerTick: Math.max(0, record.assignment.mean - record.assignment.standardDeviation),
    arcEnd: Math.min(1, record.assignment.mean + record.assignment.standardDeviation),
  };
  return { ...empty, donut: {
    center: [width / 2, height / 2], outerRadius, innerRadius,
    clickShares: record.clickCounts ?? [0, 0, 0, 0], assignment, scoreWidth: 2, scoreDotRadius: 3.5,
  } };
}

function renderLayers(layers: Layers, frame: Pair, transform: Transform) {
  const donut = layers.donut;
  return { ...layers, frame, transform, donut: donut && {
    ...donut,
    wedges: clickstreamGeometry(donut.outerRadius, donut.innerRadius, donut.clickShares).map(wedge => ({
      ...wedge, fill: dropoutPalette[wedge.channel]!,
      path: wedge.full ? '' : annularPath(0, 0, donut.outerRadius, donut.innerRadius, wedge.start, wedge.end),
    })),
    score: donut.assignment ? assignmentGeometry(donut.assignment) : null,
  } };
}

export function dropoutStudyGeometry(data: DropoutStudyInput) {
  const { frame, mode } = data;
  frameSize(frame);
  if (mode !== 'video' && mode !== 'bars' && mode !== 'donut') throw new RangeError('Invalid glyph mode');
  if (data.inputKind === 'display-proxy') {
    if (data.record !== null) throw new RangeError('Published geometry requires an unknown original record');
    return renderLayers(data.display, frame, data.display.transform);
  }
  if (data.inputKind !== 'record') throw new RangeError('Invalid input kind');
  const layers = mode === 'video' ? videoLayers(data) : mode === 'bars' ? barLayers(data) : donutLayers(data);
  return renderLayers(layers, frame, [1, 1, 0, 0]);
}
