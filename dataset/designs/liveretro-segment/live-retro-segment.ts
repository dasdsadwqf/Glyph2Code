import { annularPath, polar } from '../_shared/smartadp.ts';

type Point = readonly [number, number];
type Affine = readonly [number, number, number, number, number, number];
export type LiveRetroVariant = 'A' | 'B' | 'C';
export const audioNames = ['volume', 'pitch', 'pause', 'speechRate'] as const;
export const pitchNames = ['traffic', 'interaction', 'selling', 'order', 'urge', 'atmosphere'] as const;

export interface SegmentRecord {
  gpm: number | null;
  gpmScale: Point | null;
  chronologicalPosition: number | null;
  audio: Readonly<Record<typeof audioNames[number], number | null>> | null;
  salesPitches: Readonly<Record<typeof pitchNames[number], number>> | null;
  expressions: ReadonlyArray<{category: string; proportion: number; color: string}> | null;
  primaryExpression: {category: string; intensity: number; color: string} | null;
}

type BaseMark = {role: string; fill?: string; stroke?: string; width?: number};
type Sector = BaseMark & {kind: 'sector'; at: Point; inner: number; outer: number; angle: Point; inset?: Point};
export type LiveRetroMark = Sector
  | (BaseMark & {kind: 'circle'; at: Point; radius: number})
  | (BaseMark & {kind: 'polygon'; points: readonly Point[]})
  | (BaseMark & {kind: 'line'; from: Point; to: Point})
  | (BaseMark & {kind: 'label'; at: Point; text: string; fontSize: number; weight: 600 | 700 | 800 | 900});

export type LiveRetroInput = {variant: LiveRetroVariant; record: SegmentRecord} & (
  {inputKind: 'record'} |
  {inputKind: 'display-proxy'; sourceKey: string; frame: Point; nativeToFrame: Affine; marks: readonly LiveRetroMark[]}
);

const textPalette = ['#729bb6', '#6083a8', '#536b82', '#95c0d6', '#74a4bd', '#c3e1eb'];
const audioPalette = ['#8751a1', '#927bb6', '#a16dae', '#664673'];
const center: Point = [80, 80];
const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const color = (value: unknown) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
const pair = (value: Point) => value?.length === 2 && value.every(finite);
const fraction = (n: number | null) => n === null || finite(n) && n >= 0 && n <= 1;

function pointAt(at: Point, radius: number, angle: number): Point {
  const p = polar(at[0], at[1], radius, angle);
  return [p.x, p.y];
}

export function sectorPath(mark: Sector) {
  const [start, end] = mark.angle;
  if (mark.outer <= mark.inner || start >= end) return '';
  const inset = mark.inset ?? [0, 0];
  if (!inset.some(Boolean)) {
    if (end - start >= 360) {
      const [x, y] = mark.at;
      const r = mark.outer;
      const q = mark.inner;
      const outer = `M ${x+r} ${y} A ${r} ${r} 0 1 1 ${x-r} ${y} A ${r} ${r} 0 1 1 ${x+r} ${y} Z`;
      return q ? `${outer} M ${x+q} ${y} A ${q} ${q} 0 1 0 ${x-q} ${y} A ${q} ${q} 0 1 0 ${x+q} ${y} Z` : outer;
    }
    return annularPath(mark.at[0], mark.at[1], mark.outer, mark.inner, start, end);
  }
  const shift = (offset: number, radius: number) => offset ? Math.asin(Math.min(1, offset / radius)) * 180 / Math.PI : 0;
  const a = start + shift(inset[0], mark.outer), b = end - shift(inset[1], mark.outer);
  const c = start + shift(inset[0], mark.inner), d = end - shift(inset[1], mark.inner);
  if (b <= a) return '';
  const xy = (radius: number, angle: number) => pointAt(mark.at, radius, angle).join(' ');
  const outside = `M ${xy(mark.outer, a)} A ${mark.outer} ${mark.outer} 0 ${+(b-a>180)} 1 ${xy(mark.outer, b)}`;
  if (d <= c) {
    // The two straight gutter edges intersect beyond the inner circle of a very narrow wedge.
    const radians = (end - start) * Math.PI / 180;
    const tangent = (inset[1] + inset[0] * Math.cos(radians)) / Math.sin(radians);
    const radius = Math.hypot(tangent, inset[0]);
    const angle = start + Math.atan2(inset[0], tangent) * 180 / Math.PI;
    return `${outside} L ${xy(radius, angle)} Z`;
  }
  return `${outside} L ${xy(mark.inner, d)} A ${mark.inner} ${mark.inner} 0 ${+(d-c>180)} 0 ${xy(mark.inner, c)} Z`;
}

function validateRecord(r: SegmentRecord) {
  if (r.gpm !== null && !finite(r.gpm) || r.gpmScale !== null && (!pair(r.gpmScale) || r.gpmScale[1] <= r.gpmScale[0])) {
    throw new Error('GPM requires finite values and an increasing display range.');
  }
  if (!fraction(r.chronologicalPosition) || r.audio && audioNames.some(name => !fraction(r.audio![name]))) {
    throw new Error('Time positions and audio readings must lie between 0 and 1.');
  }
  if (r.salesPitches && (pitchNames.some(name => !finite(r.salesPitches![name]) || r.salesPitches![name] < 0)
      || !finite(pitchNames.reduce((sum, name) => sum + r.salesPitches![name], 0)))) {
    throw new Error('Six speech categories require summable nonnegative values.');
  }
  if (r.expressions?.some(x => !x.category || !color(x.color) || !finite(x.proportion) || x.proportion < 0)
      || r.expressions && new Set(r.expressions.map(x => x.category)).size !== r.expressions.length
      || r.expressions && !finite(r.expressions.reduce((sum, x) => sum + x.proportion, 0))
      || r.primaryExpression && (!r.primaryExpression.category || !color(r.primaryExpression.color)
        || !finite(r.primaryExpression.intensity) || !fraction(r.primaryExpression.intensity))) {
    throw new Error('Expression categories must be unique with valid proportions, intensities and colors.');
  }
}

function hueAt(value: number | null) {
  if (value === null) return '#969ba2';
  const start = [245, 147, 153], end = [87, 123, 174];
  return '#' + start.map((a, i) => Math.round(a + (end[i]! - a) * value).toString(16).padStart(2, '0')).join('');
}

function sector(role: string, fill: string, inner: number, outer: number, angle: Point, gap = 0): Sector {
  return {kind: 'sector', at: center, role, fill, inner, outer, angle, ...(gap ? {inset: [gap, gap]} : {})};
}

function circle(role: string, fill: string, radius: number): LiveRetroMark {
  return {kind: 'circle', at: center, role, fill, radius};
}

function split(items: readonly {amount: number; color: string}[], extent: Point, role: string, r: Point, gap = 0) {
  const total = items.reduce((sum, item) => sum + item.amount, 0);
  let start = extent[0];
  return items.filter(x => x.amount > 0).map(item => {
    const stop = start + (extent[1] - extent[0]) * item.amount / total;
    const mark = sector(role, item.color, r[0], r[1], [start, stop], gap);
    start = stop;
    return mark;
  });
}

function recordMarks(variant: LiveRetroVariant, r: SegmentRecord): LiveRetroMark[] {
  const gpm = r.gpm === null || r.gpmScale === null ? null
    : Math.max(0, Math.min(1, (r.gpm - r.gpmScale[0]) / (r.gpmScale[1] - r.gpmScale[0])));
  const audio = audioNames.map(name => r.audio?.[name] ?? null);
  const pitches = r.salesPitches ? pitchNames.map((name, i) => ({amount: r.salesPitches![name], color: textPalette[i]!})) : [];
  const faces = r.expressions?.map(x => ({amount: x.proportion, color: x.color})) ?? [];
  const timeColor = hueAt(r.chronologicalPosition);
  const marks: LiveRetroMark[] = [];

  if (variant === 'A') {
    marks.push(circle('radar-background', '#ececec', 74));
    for (const radius of [53, 61, 68]) {
      marks.push({kind: 'circle', at: center, radius, stroke: '#dcdcdc', width: 1.8, role: 'radar-guide'});
    }
    for (const angle of [0, 90]) {
      marks.push({kind: 'line', from: pointAt(center, 74, angle), to: pointAt(center, 74, angle + 180),
        stroke: '#dcdcdc', width: 1.8, role: 'radar-guide'});
    }
    marks.push(...split(pitches, [-90, 270], 'text-category', [20, 30]), ...split(faces, [-90, 270], 'expression-distribution', [34, 46]));
    if (audio.every(finite)) {
      const points = audio.map((x, i) => pointAt(center, 74 * x, -90 + 90 * i));
      marks.push({kind: 'polygon', role: 'audio-radar', points, stroke: '#808080', width: 2});
      for (const at of points) marks.push({kind: 'circle', role: 'audio-node', at, radius: 2.4, fill: '#808080'});
    }
  } else {
    const textRange: Point = variant === 'B' ? [0, 85] : [-90, 30];
    const audioRange: Point = variant === 'B' ? [180, 265] : [150, 270];
    const audioSize = (audioRange[1] - audioRange[0]) / audioNames.length;
    for (const [i, x] of audio.entries()) {
      if (x === null) continue;
      const start = audioRange[0] + i * audioSize;
      marks.push(sector('audio-petal', audioPalette[i]!, 24, 24 + 48 * x, [start + 1, start + audioSize - 1]));
    }
    marks.push(...split(pitches, textRange, 'text-category', [24, 72]));
    if (variant === 'B') {
      marks.push(...split(faces, [95, 175], 'expression-distribution', [24, 72]));
      if (gpm !== null) marks.push(sector('gpm-value', '#fe9b9a', 24, 72, [274, 274 + 80 * gpm]));
    } else {
      if (r.chronologicalPosition !== null) marks.push(sector('time-ring', timeColor, 70, 74, [-90, 270]));
      if (r.primaryExpression) marks.push(sector('expression-intensity', r.primaryExpression.color, 44, 68,
        [30, 30 + 120 * r.primaryExpression.intensity]));
    }
  }
  if (variant !== 'B' && gpm !== null) {
    marks.push(circle('gpm-background', variant === 'A' ? '#ffc8c8' : '#dcdfe6', 16));
    marks.push(sector('gpm-value', variant === 'A' ? '#ff9695' : timeColor, 0, 16, [-90, -90 + 360 * gpm]));
  }
  if (variant === 'B' && r.gpm !== null) {
    marks.push(circle('gpm-background', timeColor, 18), {kind: 'label', at: [80, 87], fontSize: 20,
      weight: 900, text: String(r.gpm), role: 'gpm-number', fill: '#34442e'});
  }
  return marks;
}

export function liveRetroScene(input: LiveRetroInput) {
  if (!['A', 'B', 'C'].includes(input.variant)) throw new Error('Unknown segment glyph variant.');
  validateRecord(input.record);
  if (input.inputKind === 'record') {
    return {frame: [160, 160] as Point, transform: '', marks: recordMarks(input.variant, input.record)};
  }
  if (!pair(input.frame) || input.frame.some(x => x <= 0) || input.nativeToFrame.length !== 6
      || !input.nativeToFrame.every(finite) || input.nativeToFrame[0] <= 0 || input.nativeToFrame[3] <= 0) {
    throw new Error('Invalid original image viewport transform.');
  }
  if (input.marks.some(mark => (mark.fill !== undefined && !color(mark.fill)) || (mark.stroke !== undefined && !color(mark.stroke)))) {
    throw new Error('Invalid source window colors.');
  }
  return {frame: input.frame, transform: `matrix(${input.nativeToFrame.join(' ')})`, marks: input.marks};
}
