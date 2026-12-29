type Pair = [number, number];
type Camp = 'red' | 'blue';

export interface MobaTowerRecord {
  eventId: string;
  occupyingTeam: Camp | null;
  timeSeconds: number | null;
}

export interface MobaTowerLayout {
  frame: Pair;
  center: Pair;
  width: number;
  height: number;
  borderWidth: number;
  pictogramScale?: number;
  backgroundColor: string;
  symbolColor: string;
  cardColor: string;
  teamColors: Record<Camp | 'unknown', string>;
  timeline: { seconds: Pair; x: Pair; axisY: number; gap: number } | null;
}

export interface MobaTowerInput {
  inputKind: 'display-proxy' | 'record';
  record: MobaTowerRecord;
  layout: MobaTowerLayout;
  companions?: {record: MobaTowerRecord; center: Pair}[];
}

const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const pair = (value: unknown): value is Pair => Array.isArray(value) && value.length === 2 && value.every(finite);
const color = (value: unknown): value is string => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value);

export function mobaTowerGeometry(input: MobaTowerInput) {
  if (!input || !['display-proxy', 'record'].includes(input.inputKind)) throw Error('Invalid beacon record type');
  const { record, layout } = input;
  if (!record || typeof record.eventId !== 'string' || !record.eventId.trim()
      || (record.occupyingTeam !== null && record.occupyingTeam !== 'red' && record.occupyingTeam !== 'blue')
      || (record.timeSeconds !== null && (!finite(record.timeSeconds) || record.timeSeconds < 0))) {
    throw Error('Supply event ID, nullable occupying side and nonnegative seconds');
  }
  if (!layout || !pair(layout.frame) || layout.frame.some(v => v <= 0)
      || !pair(layout.center) || ![layout.width, layout.height, layout.borderWidth].every(v => finite(v) && v > 0)
      || layout.borderWidth >= Math.min(layout.width, layout.height)
      || !layout.teamColors || ![layout.teamColors.red, layout.teamColors.blue, layout.teamColors.unknown,
                                layout.cardColor, layout.symbolColor, layout.backgroundColor].every(color)) {
    throw Error('Supply valid dimensions, positions, marker sizes and explicit colors');
  }
  const scale = layout.pictogramScale;
  if (scale !== undefined && (!finite(scale) || scale <= 0 || scale > 1)) {
    throw Error('Lighthouse icon fraction within the box must be positive and at most one');
  }
  const { timeline } = layout;
  if (timeline !== null && (!timeline || !pair(timeline.seconds) || !pair(timeline.x)
      || timeline.seconds[0] < 0 || timeline.seconds[0] >= timeline.seconds[1]
      || timeline.x[0] >= timeline.x[1] || timeline.x[0] < 0 || timeline.x[1] > layout.frame[0]
      || !finite(timeline.axisY) || timeline.axisY < 0 || timeline.axisY > layout.frame[1]
      || !finite(timeline.gap) || timeline.gap < 0)) {
    throw Error('Timeline needs an increasing seconds domain and coordinates within the canvas');
  }
  const { timeSeconds, occupyingTeam } = record;
  const center: Pair = [...layout.center];
  let connector: {x: number; y1: number; y2: number} | null = null;
  if (timeline && timeSeconds !== null) {
    const [begin, end] = timeline.seconds;
    if (timeSeconds < begin || timeSeconds > end) throw Error('Event time outside supplied domain');
    const [left, right] = timeline.x;
    center[0] = left + (right - left) * ((timeSeconds - begin) / (end - begin));
    const side = occupyingTeam === 'red' ? -1 : occupyingTeam === 'blue' ? 1 : 0;
    center[1] = timeline.axisY + side * (timeline.gap + layout.height / 2);
    if (side) connector = { x: center[0], y1: timeline.axisY + side * timeline.gap, y2: timeline.axisY };
  }
  return {
    center, connector, timeSeconds, team: occupyingTeam, eventId: record.eventId,
    left: center[0] - layout.width / 2, top: center[1] - layout.height / 2,
    ink: layout.teamColors[occupyingTeam ?? 'unknown'],
  };
}

export function mobaTowerMarks(input: MobaTowerInput) {
  const primary = mobaTowerGeometry(input);
  if (input.companions !== undefined && !Array.isArray(input.companions)) {
    throw Error('Provide individual records and positions for adjacent marks');
  }
  const ids = new Set([primary.eventId]);
  const earlier = (input.companions ?? []).map(entry => {
    if (!entry || !pair(entry.center)) throw Error('Adjacent marks need valid positions');
    const mark = mobaTowerGeometry({ ...input, record: entry.record, layout: { ...input.layout, center: entry.center } });
    if (ids.has(mark.eventId)) throw Error('Event IDs must be unique within the frame');
    ids.add(mark.eventId);
    return mark;
  });
  return [...earlier, primary];
}
