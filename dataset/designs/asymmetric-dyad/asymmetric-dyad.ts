const modes = ['gestalt-seesaw', 'difference-only', 'ego-alter-extent', 'maximum-and-balance'] as const;
export type AsymmetricDyadMode = typeof modes[number];
type Pair = readonly [number, number];
type Rating = number | null;

export interface AsymmetricDyadRecord {
  valueDomain: Pair;
  /** Pairs of ego and alter ratings in time order. The first row is at the bottom. */
  rows: readonly (readonly [Rating, Rating])[];
}

export interface AsymmetricDyadLayout {
  frame: Pair;
  centerX: number;
  bottomY: number;
  rowStep: number;
  pixelsPerRating: number;
  barWidth: number;
  background?: string;
  ink?: string;
  egoColor?: string;
  alterColor?: string;
  axis?: {top: number; bottom: number; width: number};
  pivot?: {radius: number; color: string};
}

export interface AsymmetricDyadOptions {
  mode: AsymmetricDyadMode;
  layout: AsymmetricDyadLayout;
  /** New records use a continuous signed angle, with default scale 20 degrees per full domain. */
  tiltScale?: {degreesPerRating: number; maxDegrees: number};
}

export interface AsymmetricDyadSourceDisplay extends AsymmetricDyadRecord {
  mode: AsymmetricDyadMode;
  layout: AsymmetricDyadLayout;
  sourceShaftAnglesDegrees?: readonly number[];
}

export type AsymmetricDyadData =
  | {inputKind: 'source'; display: AsymmetricDyadSourceDisplay; sourceEvidence?: unknown}
  | {inputKind: 'record'; record: AsymmetricDyadRecord; options: AsymmetricDyadOptions};

interface Mark {
  role: string;
  x1: number;
  x2: number;
  y1: number;
  y2: number;
  color: string;
}

const svgLimit = 33_554_428;
const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const coordinate = (value: unknown): value is number => finite(value) && Math.abs(value) <= svgLimit;
const size = (value: unknown): value is number => coordinate(value) && Math.fround(value) > 2 ** -20;
const color = (value: unknown) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);

function readRecord(value: unknown): AsymmetricDyadRecord {
  const record = value as AsymmetricDyadRecord | null;
  if (!record || !Array.isArray(record.valueDomain) || record.valueDomain.length !== 2 ||
      !record.valueDomain.every(finite) || !(record.valueDomain[1] > record.valueDomain[0]) ||
      !Number.isFinite(record.valueDomain[1] - record.valueDomain[0]) ||
      !Array.isArray(record.rows) || !record.rows.length) throw Error('Bidirectional graph needs an increasing score range and at least one row');
  const [min, max] = record.valueDomain;
  const rows = Array.from(record.rows, pair => {
    if (!Array.isArray(pair) || pair.length !== 2 || ![pair[0], pair[1]].every(v => v === null || finite(v) && v >= min && v <= max)) {
      throw Error('Each row needs two scores. Use null for an explicitly unknown score');
    }
    return [pair[0], pair[1]] as const;
  });
  return {valueDomain: [min, max], rows};
}

function readLayout(value: AsymmetricDyadLayout, span: number, rowCount: number) {
  const {frame, centerX, bottomY, rowStep, pixelsPerRating, barWidth, axis, pivot,
    background = '#ffffff', ink = '#231f20', egoColor = '#8ac2e9', alterColor = '#f89f75'} = value ?? {};
  if (!Array.isArray(frame) || frame.length !== 2 || !frame.every(size) ||
      ![centerX, bottomY, bottomY - (rowCount - 1) * rowStep].every(coordinate) ||
      ![rowStep, pixelsPerRating, barWidth].every(size) ||
      !coordinate(Math.abs(centerX) + span * pixelsPerRating + barWidth) ||
      !coordinate(Math.max(Math.abs(bottomY), Math.abs(bottomY - (rowCount - 1) * rowStep)) + span * pixelsPerRating + barWidth) ||
      (axis && (![axis.top, axis.bottom].every(coordinate) || axis.top >= axis.bottom || !size(axis.width))) ||
      (pivot && (!size(pivot.radius) || !color(pivot.color)))) throw Error('Invalid bidirectional graph dimensions');
  if (![background, ink, egoColor, alterColor].every(color)) throw Error('Invalid bidirectional graph colors');
  return {frame: [frame[0], frame[1]] as const, centerX, bottomY, rowStep, pixelsPerRating, barWidth,
    background, ink, egoColor, alterColor, axis: axis ? {...axis} : undefined,
    pivot: pivot ? {...pivot} : {radius: barWidth * 0.64, color: ink}};
}

export function asymmetricDyadFromRecord(value: unknown, options: AsymmetricDyadOptions): AsymmetricDyadData {
  const record = readRecord(value);
  const settings = {mode: options?.mode, layout: options?.layout,
    ...(options?.tiltScale ? {tiltScale: {...options.tiltScale}} : {})};
  const data = {inputKind: 'record', record, options: settings} as const;
  asymmetricDyadGeometry(data);
  return data;
}

export function asymmetricDyadGeometry(data: AsymmetricDyadData) {
  if (data?.inputKind !== 'record' && data?.inputKind !== 'source') throw Error('Invalid bidirectional graph input type');
  const source = data.inputKind === 'source';
  const record = readRecord(source ? data.display : data.record);
  const settings = source ? data.display : data.options;
  if (!settings || !modes.includes(settings.mode)) throw Error('Invalid bidirectional graph encoding');
  const {mode} = settings;
  const [min, max] = record.valueDomain;
  const span = max - min;
  const layout = readLayout(settings.layout, span, record.rows.length);
  const {centerX, ink, egoColor, alterColor, pixelsPerRating, rowStep, bottomY} = layout;
  const angles = source ? data.display.sourceShaftAnglesDegrees : undefined;
  const tilt = source ? undefined : data.options.tiltScale;
  if (angles !== undefined && (mode !== 'gestalt-seesaw' || !Array.isArray(angles) ||
      angles.length !== record.rows.length || !angles.every(angle => finite(angle) && Math.abs(angle) < 90))) {
    throw Error('Supply a valid visible seesaw tilt per row');
  }
  if (tilt && (!finite(tilt.degreesPerRating) || tilt.degreesPerRating < 0 ||
      !finite(tilt.maxDegrees) || tilt.maxDegrees < 0 || tilt.maxDegrees >= 90)) throw Error('Invalid seesaw angle scale');

  const rows = record.rows.map(([ego, alter], index) => {
    const y = bottomY - index * rowStep;
    const difference = ego === null || alter === null ? null : alter - ego;
    const egoExtent = ego === null ? null : ego - min;
    const alterExtent = alter === null ? null : alter - min;
    const marks: Mark[] = [];
    let angleDegrees: number | null = null;
    const mark = (role: string, extent: number, color: string, angle = 0) => {
      if (extent === 0) return;
      const distance = extent * pixelsPerRating;
      const radians = angle * Math.PI / 180;
      marks.push({role, x1: centerX, x2: centerX + distance * Math.cos(radians),
        y1: y, y2: y + distance * Math.sin(radians), color});
    };
    if (mode === 'ego-alter-extent') {
      if (egoExtent !== null) mark('ego-extent', -egoExtent, egoColor);
      if (alterExtent !== null) mark('alter-extent', alterExtent, alterColor);
    }
    if (difference !== null && egoExtent !== null && alterExtent !== null) {
      if (mode === 'gestalt-seesaw') {
        const bound = tilt?.maxDegrees ?? 20;
        const scaled = tilt ? difference * tilt.degreesPerRating : difference / span * bound;
        const angle = angles?.[index] ?? Math.max(-bound, Math.min(bound, scaled));
        angleDegrees = angle;
        mark('ego-arm', -egoExtent, ink, angle);
        mark('alter-arm', alterExtent, ink, angle);
      }
      if (mode === 'difference-only') {
        mark(difference > 0 ? 'alter-difference' : 'ego-difference', difference, difference > 0 ? alterColor : egoColor);
      }
      if (mode === 'maximum-and-balance') {
        if (difference !== 0) mark(difference > 0 ? 'alter-maximum' : 'ego-maximum',
          Math.max(egoExtent, alterExtent), difference > 0 ? alterColor : egoColor);
        mark('mutual-balance', Math.min(egoExtent, alterExtent), ink);
      }
    }
    return {index, y, ego, alter, difference, marks, angleDegrees,
      pivot: angleDegrees === null ? null : {x: centerX, y, ...layout.pivot}};
  });
  const axis = mode === 'gestalt-seesaw' ? null : layout.axis ??
    {top: rows.at(-1)!.y - rowStep, bottom: bottomY + rowStep, width: layout.barWidth / 3};
  if (axis && (!coordinate(axis.top) || !coordinate(axis.bottom))) throw Error('Invalid bidirectional graph axis dimensions');
  return {inputKind: data.inputKind, mode, viewBox: [0, 0, ...layout.frame] as const, rows,
    background: layout.background, centerX, ink, barWidth: layout.barWidth, axis};
}
