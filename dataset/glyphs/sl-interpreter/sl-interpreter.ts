import { annularPath, polar } from '../_shared/smartadp.ts';

type Point = readonly [number, number];
export type SlInterpreterStatus = 'predicted' | 'correctly-predicted' | null;
export interface SlInterpreterPartner { point: Point; status: SlInterpreterStatus }

export interface SlInterpreterRankRecord {
  rank: number | null;
  status: SlInterpreterStatus;
}

export interface SlInterpreterRadarRecord {
  focus: Point | null;
  partners: readonly SlInterpreterPartner[] | null;
}

export interface SlInterpreterRankDisplay {
  center: Point;
  outerRadius: number;
  nodeRadius: number;
  sweepDegrees: number;
  status: SlInterpreterStatus;
  nodeFill: string;
  sectorFill: string;
  sectorRim?: { stroke: string; width: number };
  rimStroke: string;
  leaderStroke: string;
  rimWidth: number;
  leaderWidth: number;
}

export interface SlInterpreterRadarDisplay {
  center: Point;
  focusRadius: number;
  focusFill: string;
  rings: readonly number[];
  ringStroke: string;
  ringWidth: number;
  partners: readonly { center: Point; radius: number; fill: string; status: SlInterpreterStatus }[];
  contextLabel?: { center: Point; radius: number; strokeWidth: number; textBaseline: number; fontSize: number };
}

export type SlInterpreterInput = { frame: Point } & (
  | { inputKind: 'record'; variant: 'rank'; record: SlInterpreterRankRecord }
  | { inputKind: 'record'; variant: 'radar'; record: SlInterpreterRadarRecord }
  | { inputKind: 'display-proxy'; variant: 'rank'; record: null; display: SlInterpreterRankDisplay }
  | { inputKind: 'display-proxy'; variant: 'radar'; record: null; display: SlInterpreterRadarDisplay }
);

const paintedStatus = { predicted: '#19d3f3', 'correctly-predicted': '#ef553b' } as const;

function statusFill(status: SlInterpreterStatus) {
  if (status === null) return '#8a8993';
  if (status === 'predicted' || status === 'correctly-predicted') return paintedStatus[status];
  throw new RangeError('Unknown status');
}

function bounded(value: number, label: string, min: number, max: number) {
  if (!Number.isFinite(value) || value < min || value > max) throw new RangeError(`Invalid ${label}`);
}

function point(value: Point, label: string, limit = 32768) {
  if (!Array.isArray(value) || value.length !== 2) throw new RangeError(`Invalid ${label}`);
  bounded(value[0], label, -limit, limit);
  bounded(value[1], label, -limit, limit);
}

function positive(value: number, label: string) {
  bounded(value, label, .01, 8192);
}

function colors(...values: string[]) {
  if (values.some(value => typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value))) {
    throw new RangeError('Invalid display color');
  }
}

function rankGeometry(frame: Point, display: SlInterpreterRankDisplay) {
  const { center: [cx, cy], nodeRadius, outerRadius, sweepDegrees } = display;
  point(display.center, 'center');
  positive(outerRadius, 'outer radius');
  positive(nodeRadius, 'node radius');
  if (outerRadius <= nodeRadius) throw new RangeError('Invalid relative radius');
  bounded(sweepDegrees, 'sweep', .001, 360);
  positive(display.rimWidth, 'rim width');
  positive(display.leaderWidth, 'leader width');
  colors(display.nodeFill, display.sectorFill, display.rimStroke, display.leaderStroke);
  if (display.sectorRim) {
    colors(display.sectorRim.stroke);
    positive(display.sectorRim.width, 'sector rim width');
  }
  statusFill(display.status);
  const end = sweepDegrees - 90;
  const arc = sweepDegrees === 360
    ? `${annularPath(cx, cy, outerRadius, nodeRadius, -90, 90)} ${annularPath(cx, cy, outerRadius, nodeRadius, 90, 270)}`
    : annularPath(cx, cy, outerRadius, nodeRadius, -90, end);
  return { ...display, state: 'ready' as const, variant: 'rank' as const, frame, arc,
    leader: { start: polar(cx, cy, nodeRadius, end), end: polar(cx, cy, outerRadius, end) } };
}

function radarGeometry(frame: Point, display: SlInterpreterRadarDisplay) {
  point(display.center, 'focus center');
  positive(display.focusRadius, 'focus radius');
  positive(display.ringWidth, 'ring width');
  colors(display.focusFill, display.ringStroke);
  if (display.rings.length !== 5 || display.rings.some((radius, i) => radius <= (display.rings[i - 1] ?? 0))) {
    throw new RangeError('Expected five increasing Radar guides');
  }
  display.rings.forEach(radius => positive(radius, 'ring radius'));
  if (display.partners.length > 1000) throw new RangeError('Too many partners');
  for (const partner of display.partners) {
    point(partner.center, 'partner center');
    positive(partner.radius, 'partner radius');
    colors(partner.fill);
    statusFill(partner.status);
  }
  if (display.contextLabel) {
    const { center, radius, strokeWidth, textBaseline, fontSize } = display.contextLabel;
    point(center, 'context center');
    positive(radius, 'context radius');
    positive(strokeWidth, 'context stroke');
    bounded(textBaseline, 'context baseline', -8192, 8192);
    positive(fontSize, 'context font size');
  }
  return { ...display, state: 'ready' as const, variant: 'radar' as const, frame };
}

export function slInterpreterGeometry(input: SlInterpreterInput) {
  const { frame, variant } = input;
  point(frame, 'frame');
  frame.forEach(extent => bounded(extent, 'frame extent', 16, 8192));
  const unknown = { frame, variant, state: 'unknown' as const };
  if (input.inputKind === 'display-proxy') {
    if (input.record !== null) throw new RangeError('Display observations cannot carry an original record');
    return input.variant === 'rank' ? rankGeometry(frame, input.display) : radarGeometry(frame, input.display);
  }
  const center = [frame[0] / 2, frame[1] / 2] as const;
  const outerRadius = Math.min(...frame) * .4;
  if (input.variant === 'rank') {
    const { rank, status } = input.record;
    const nodeFill = statusFill(status);
    if (rank === null) return unknown;
    if (!Number.isInteger(rank)) throw new RangeError('Rank must be an integer');
    bounded(rank, 'rank', 1, 50);
    const scale = outerRadius / 15;
    return rankGeometry(frame, {
      center, outerRadius, nodeRadius: 5 * scale, sweepDegrees: 360 * (rank / 50), status, nodeFill,
      sectorFill: '#a9e5ff', rimStroke: '#008ba3', leaderStroke: '#008ba3', rimWidth: .5 * scale, leaderWidth: scale,
    });
  }
  const { focus, partners } = input.record;
  if (focus === null || partners === null) return unknown;
  point(focus, 'focus', 1e12);
  if (partners.length > 50) throw new RangeError('Radar uses up to 50 visible partners');
  const relative = partners.map(partner => {
    point(partner.point, 'partner point', 1e12);
    return { dx: partner.point[0] - focus[0], dy: partner.point[1] - focus[1], status: partner.status };
  });
  const longest = Math.max(0, ...relative.map(({ dx, dy }) => Math.hypot(dx, dy))) || 1;
  const scale = outerRadius / 40;
  return radarGeometry(frame, {
    center, focusRadius: 4 * scale, focusFill: '#a764fa', ringStroke: '#b3b3b3', ringWidth: .5 * scale,
    rings: [10, 17.5, 25, 32.5, 40].map(r => r * scale),
    partners: relative.map(({ dx, dy, status }) => ({
      center: [center[0] + dx / longest * outerRadius, center[1] + dy / longest * outerRadius],
      radius: 2 * scale, fill: statusFill(status), status,
    })),
  });
}
