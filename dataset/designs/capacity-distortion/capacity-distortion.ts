import { annularPath } from '../_shared/smartadp.ts';

export const capacityDistanceClasses = ['contraction', 'expansion', 'neither'] as const;
export type CapacityDistanceClass = typeof capacityDistanceClasses[number];
export type CapacityDistortionSectorId = `${CapacityDistanceClass}:${CapacityDistanceClass}`;
export type CapacityCount = number | null;
export type CapacityCountRow = readonly [CapacityCount, CapacityCount, CapacityCount];
export type CapacityCountMatrix = readonly [CapacityCountRow, CapacityCountRow, CapacityCountRow];
type Pair = readonly [number, number];
type CountStatus = 'known' | 'empty' | 'partial' | 'unknown';
type RimClass = Exclude<CapacityDistanceClass, 'neither'>;

export interface CapacityDistortionRecord {
  id: string;
  counts: CapacityCountMatrix | null;
}

export interface CapacityDistortionOptions {
  scale: number;
}

interface Angles {
  start: number;
  end: number;
}

export interface CapacityObservedEdge extends Angles {
  absolute: RimClass;
  color: string;
  innerRadius: number;
  outerRadius: number;
}

export interface CapacityObservedSector extends Angles {
  relative: CapacityDistanceClass;
  fill: string;
  radius: number;
  edges: readonly CapacityObservedEdge[];
}

export interface CapacityDistortionDisplayProxy {
  inputKind: 'display-proxy';
  frame: Pair;
  center: Pair;
  background?: string;
  proxy: { sectors: readonly CapacityObservedSector[] };
  publishedRecord?: CapacityDistortionRecord;
  sourceEvidence?: unknown;
}

export interface CapacityDistortionRecordInput {
  inputKind: 'record';
  record: CapacityDistortionRecord;
  options: CapacityDistortionOptions;
}

export type CapacityDistortionData = CapacityDistortionDisplayProxy | CapacityDistortionRecordInput;

interface Subsector extends Angles {
  id: CapacityDistortionSectorId;
  absolute: CapacityDistanceClass;
  count: CapacityCount;
  path: string;
}

interface Rim extends CapacityObservedEdge {
  path: string;
}

interface Group {
  relative: CapacityDistanceClass;
  status: CountStatus;
  counts: CapacityCountRow;
  total: CapacityCount;
  radius: number | null;
  fill: string;
  path: string;
  sectors: Subsector[];
  edges: Rim[];
}

export interface CapacityDistortionGeometry {
  inputKind: CapacityDistortionData['inputKind'];
  status: CountStatus | 'observed';
  countTotal: CapacityCount;
  center: Pair;
  viewBox: readonly [number, number, number, number];
  background: string;
  groups: Group[];
}

const groupAngles = { contraction: -90, expansion: 150, neither: 30 };
const groupColors = { contraction: '#ffff4e', expansion: '#853695', neither: '#989898' };
const rimColors = { contraction: '#db0000', expansion: '#000000' };
const missingRow: CapacityCountRow = [null, null, null];
const groupSpan = 120;

const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const positive = (value: unknown): value is number => finite(value) && value > 0;
const hexColor = (value: unknown): value is string => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value);
const pair = (value: unknown): value is Pair => Array.isArray(value) && value.length === 2 && value.every(finite) &&
  finite(value[0]) && finite(value[1]);

function countTotal(counts: readonly CapacityCount[]): CapacityCount {
  let total = 0;
  for (const count of counts) {
    total += count ?? 0;
    if (!Number.isSafeInteger(total)) throw Error('Capacity count sum exceeds the safe integer range');
  }
  return counts.includes(null) ? null : total;
}

function countStatus(counts: readonly CapacityCount[], total: CapacityCount): CountStatus {
  if (total !== null) return total > 0 ? 'known' : 'empty';
  return counts.every(count => count === null) ? 'unknown' : 'partial';
}

function copyCountRow([contraction, expansion, neither]: CapacityCountRow): CapacityCountRow {
  return [contraction, expansion, neither];
}

function validateRecord(input: unknown): CapacityDistortionRecord {
  const record = input as CapacityDistortionRecord | null;
  if (!record || typeof record.id !== 'string' || !record.id.trim())
    throw Error('Capacity record requires id');
  if (record.counts === null) return {id: record.id, counts: null};
  if (!Array.isArray(record.counts) || record.counts.length !== 3)
    throw Error('Capacity counts require a 3×3 grid or null');

  const rows = [...record.counts];
  for (const row of rows) {
    if (!Array.isArray(row) || row.length !== 3 || ![...row].every(count =>
      count === null || (typeof count === 'number' && Number.isSafeInteger(count) && count >= 0)))
      throw Error('Each Capacity count must be a nonnegative safe integer or null');
  }
  countTotal(rows.flat());
  return {id: record.id, counts: [copyCountRow(rows[0]), copyCountRow(rows[1]), copyCountRow(rows[2])]};
}

function groupCounts(record: CapacityDistortionRecord | undefined, relative: CapacityDistanceClass) {
  return record?.counts?.[capacityDistanceClasses.indexOf(relative)] ?? missingRow;
}

function makeGroup(relative: CapacityDistanceClass, counts: CapacityCountRow): Group {
  const total = countTotal(counts);
  return {relative, counts, total, status: countStatus(counts, total), radius: null,
    fill: groupColors[relative], path: '', sectors: [], edges: []};
}

function addSubsector(group: Group, center: Pair, absolute: CapacityDistanceClass, start: number, end: number) {
  if (end <= start || group.radius === null) return;
  group.sectors.push({id: `${group.relative}:${absolute}`, absolute, start, end,
    count: group.counts[capacityDistanceClasses.indexOf(absolute)],
    path: annularPath(...center, group.radius, 0, start, end)});
}

function rim(center: Pair, edge: CapacityObservedEdge): Rim {
  return {...edge, path: annularPath(...center, edge.outerRadius, edge.innerRadius, edge.start, edge.end)};
}

function validateObservations(data: CapacityDistortionDisplayProxy) {
  if (!pair(data.frame) || !data.frame.every(positive) || !pair(data.center) ||
      (data.background !== undefined && !hexColor(data.background)) || !Array.isArray(data.proxy?.sectors))
    throw Error('Invalid observed Capacity canvas or sector');
  const seen = new Set<CapacityDistanceClass>();
  for (const entry of data.proxy.sectors) {
    if (!entry || seen.has(entry.relative) || !capacityDistanceClasses.includes(entry.relative) ||
        !hexColor(entry.fill) || !positive(entry.radius) || !validAngles(entry) || !Array.isArray(entry.edges))
      throw Error('Invalid observed Capacity sector color, angle, radius or category');
    seen.add(entry.relative);
    const seenEdges = new Set<RimClass>();
    for (const edge of entry.edges) {
      if (!edge || (edge.absolute !== 'contraction' && edge.absolute !== 'expansion') ||
          seenEdges.has(edge.absolute) || !hexColor(edge.color) || !validAngles(edge) ||
          edge.start < entry.start || edge.end > entry.end || !finite(edge.innerRadius) ||
          edge.innerRadius < 0 || !positive(edge.outerRadius) || edge.outerRadius <= edge.innerRadius)
        throw Error('Invalid observed Capacity border band color, angle, radius or category');
      seenEdges.add(edge.absolute);
    }
  }
}

function validAngles({start, end}: Angles) {
  return finite(start) && finite(end) && end > start && end - start <= groupSpan &&
    Math.abs(start) <= 360 && Math.abs(end) <= 360;
}

function observedGeometry(data: CapacityDistortionDisplayProxy): CapacityDistortionGeometry {
  validateObservations(data);
  const record = data.publishedRecord === undefined ? undefined : validateRecord(data.publishedRecord);
  const groups = capacityDistanceClasses.map(relative => {
    const group = makeGroup(relative, groupCounts(record, relative));
    const entry = data.proxy.sectors.find(candidate => candidate.relative === relative);
    if (!entry) return group;
    const {start, end, radius} = entry;
    group.radius = radius;
    group.fill = entry.fill;
    group.path = annularPath(...data.center, radius, 0, start, end);
    group.edges = entry.edges.map(edge => rim(data.center, edge));

    let cursor = start;
    const edges = [...entry.edges].sort((left, right) => left.start - right.start);
    for (const [index, edge] of edges.entries()) {
      addSubsector(group, data.center, 'neither', cursor, edge.start);
      cursor = Math.min(edge.end, edges[index + 1]?.start ?? end);
      addSubsector(group, data.center, edge.absolute, edge.start, cursor);
    }
    addSubsector(group, data.center, 'neither', cursor, end);
    return group;
  });
  return {inputKind: 'display-proxy', status: 'observed', center: data.center,
    countTotal: countTotal(groups.flatMap(group => group.counts)),
    viewBox: [0, 0, ...data.frame], background: data.background ?? '#ffffff', groups};
}

function recordGeometry(record: CapacityDistortionRecord, options: CapacityDistortionOptions): CapacityDistortionGeometry {
  if (!positive(options?.scale)) throw Error('Capacity radius ratio must be positive');
  const groups = capacityDistanceClasses.map(relative => makeGroup(relative, groupCounts(record, relative)));
  for (const group of groups) {
    if (group.total !== null) group.radius = options.scale * Math.sqrt(group.total);
  }
  const maxRadius = Math.max(...groups.map(group => group.radius ?? 0));
  const side = Math.max(200, Math.ceil(2 * maxRadius + 24));
  if (!Number.isSafeInteger(side) || (maxRadius === 0 && groups.some(group => (group.total ?? 0) > 0)))
    throw Error('Capacity radius or canvas dimensions out of range');
  const center: Pair = [side / 2, side / 2];
  for (const group of groups) {
    const {radius, relative, total} = group;
    if (!radius || !total) continue;
    const groupStart = groupAngles[relative];
    group.path = annularPath(...center, radius, 0, groupStart, groupStart + groupSpan);
    const rimWidth = Math.min(3, Math.max(1, radius * 0.065), radius * 0.25);
    let cumulative = 0;
    for (const [index, absolute] of capacityDistanceClasses.entries()) {
      const count = group.counts[index];
      if (!count) continue;
      const start = groupStart + groupSpan * (cumulative / total);
      cumulative += count;
      const end = groupStart + groupSpan * (cumulative / total);
      addSubsector(group, center, absolute, start, end);
      if (absolute !== 'neither' && end > start) {
        group.edges.push(rim(center,
          {absolute, color: rimColors[absolute], start, end, innerRadius: radius - rimWidth, outerRadius: radius}));
      }
    }
  }
  const counts = groups.flatMap(group => group.counts);
  const total = countTotal(counts);
  return {inputKind: 'record', status: countStatus(counts, total), countTotal: total, center,
    viewBox: [0, 0, side, side], background: '#ffffff', groups};
}

export function capacityDistortionGeometry(data: CapacityDistortionData): CapacityDistortionGeometry {
  if (data?.inputKind === 'display-proxy') return observedGeometry(data);
  if (data?.inputKind === 'record') return recordGeometry(validateRecord(data.record), data.options);
  throw Error('Invalid Capacity input type');
}

export function capacityDistortionFromRecord(record: unknown, options: unknown): CapacityDistortionRecordInput {
  const input = {inputKind: 'record' as const, record: validateRecord(record),
    options: {scale: (options as CapacityDistortionOptions | null)?.scale as number}};
  recordGeometry(input.record, input.options);
  return input;
}
