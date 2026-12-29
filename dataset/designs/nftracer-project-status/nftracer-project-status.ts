import { annularPath, polar } from '../_shared/smartadp.ts';

type Point = readonly [number, number];
type Box = readonly [number, number, number, number];
type Role = 'holder' | 'buyer' | 'seller';
type Metric = 'm1' | 'm2' | 'm3' | 'imp';
type RoleValues = Readonly<Record<Role, number | null>>;
type MetricValues = Readonly<Record<Metric, number | null>>;
type Logo = { palette: readonly string[]; rows: readonly (readonly number[])[] };
type Layout = { center: Point; innerRadius: number; outerRadius: number; outerStroke: number;
  pieCenter: Point; pieRadius: number; logoCenter: Point; logoRadius: number; logoBounds?: Box };
type ScientificRecord = { projectName?: string; roleCounts: RoleValues; normalizedMetrics: MetricValues; logo?: Logo };
type GuideLeader = { id: Metric | Role | 'logo'; center: Point; endX: number; width: number; radius: number; color: string };
export type NFTracerPublicationGuides = {
  leaders: readonly GuideLeader[];
  scale: { center: Point; radii: Point; angles: Point; width: number; tip: readonly [Point, Point, Point] };
  labels: readonly { text: '0' | '1' | '[IMP]'; position: Point; size: number; anchor: 'end' | 'middle'; strokeWidth?: number }[];
};
type DisplayRecord = { observedShares: RoleValues; observedMetrics: MetricValues; layout: Layout;
  logo?: Logo; publicationGuides?: NFTracerPublicationGuides };

export type NFTracerProjectStatusInput = { frame: Point } & (
  { inputKind: 'record'; record: ScientificRecord } |
  { inputKind: 'display-proxy'; record: null; display: DisplayRecord }
);

export const nftracerProjectRoles = ['holder', 'buyer', 'seller'] as const;
const metrics = [
  { id: 'm1', start: -90, color: '#efa25c', label: 'Recency' },
  { id: 'm3', start: 0, color: '#45bcd8', label: 'Propensity' },
  { id: 'imp', start: 90, color: '#e37677', label: 'Impact dynamics' },
  { id: 'm2', start: 180, color: '#32af92', label: 'Preferential attachment' },
] as const;
const roleColor = { holder: '#c9c9c9', buyer: '#7030a0', seller: '#c5a6dd' } as const;
const finite = (n: number) => typeof n === 'number' && Number.isFinite(n);
const validTuple = (v: readonly number[], size: number) => Array.isArray(v) && v.length === size && v.every(finite);

function drawGuides(guides?: NFTracerPublicationGuides) {
  if (guides === undefined) return null;
  const { leaders, scale, labels } = guides;
  const positive = (v: number) => finite(v) && v > 0;
  if (!Array.isArray(leaders) || leaders.length > 8 || new Set(leaders.map(v => v.id)).size !== leaders.length ||
      leaders.some(v => !validTuple(v.center,2) || !positive(v.width) || !positive(v.radius) ||
        !finite(v.endX) || !/^#[\da-f]{6}$/i.test(v.color)) || !scale ||
      !validTuple(scale.center,2) || !validTuple(scale.angles,2) || !validTuple(scale.radii,2) ||
        !scale.radii.every(positive) || !positive(scale.width) ||
      !Array.isArray(scale.tip) || scale.tip.length !== 3 || !scale.tip.every(v => validTuple(v,2)) ||
      !Array.isArray(labels) || labels.length > 3 || labels.some(v => !validTuple(v.position,2) || !positive(v.size) ||
        !['0','1','[IMP]'].includes(v.text) || !['end','middle'].includes(v.anchor) ||
        (v.strokeWidth !== undefined && (!finite(v.strokeWidth) || v.strokeWidth < 0 || v.strokeWidth > 2))))
    throw new RangeError('Invalid published annotation geometry');
  const [start, end] = scale.angles;
  if (!(end > start && end - start < 180)) throw new RangeError('Invalid published annotation arc angle');
  const point = (angle: number) => {
    const {x, y} = polar(0,0,1,angle);
    return `${scale.center[0]+x*scale.radii[0]} ${scale.center[1]+y*scale.radii[1]}`;
  };
  const path = `M ${point(start)} A ${scale.radii.join(' ')} 0 0 1 ${point(end)}`;
  return { leaders, labels, scale: { width:scale.width, path, tip:scale.tip.map(v => v.join(',')).join(' ') } };
}

function validateMetrics(raw: MetricValues) {
  if (!raw || metrics.some(({ id }) => raw[id] !== null && (!finite(raw[id]) || raw[id]! < 0 || raw[id]! > 1))) {
    throw new RangeError('Normalize mechanism and impact values to 0–1. Use null for unknowns');
  }
}

function fromRecord(record: ScientificRecord, frame: Point) {
  if (!record || !record.roleCounts) throw new RangeError('Provide project role counts');
  const counts = nftracerProjectRoles.map(role => record.roleCounts[role]);
  if (counts.some(n => n !== null && (!Number.isSafeInteger(n) || n < 0))) {
    throw new RangeError('Project role counts must be nonnegative integers or null');
  }
  validateMetrics(record.normalizedMetrics);
  const total = counts.some(n => n === null) ? null : counts.reduce<number>((sum, n) => sum + (n ?? 0), 0);
  if (total !== null && !Number.isSafeInteger(total)) throw new RangeError('Total project role count out of range');
  const members = Object.fromEntries(nftracerProjectRoles.map((role, i) => [
    role, total && counts[i] !== null ? counts[i]! / total : null,
  ])) as RoleValues;
  const radius = Math.min(...frame) / 2;
  const center: Point = [frame[0] / 2, frame[1] / 2];
  const layout: Layout = { center, innerRadius: radius * .78, outerRadius: radius * .94, outerStroke: radius * .017,
    pieCenter: center, pieRadius: radius * .69, logoCenter: center, logoRadius: radius * .49 };
  return { layout, members, values: record.normalizedMetrics, logo: record.logo, total, projectName: record.projectName };
}

function fromDisplay(input: Extract<NFTracerProjectStatusInput, { inputKind: 'display-proxy' }>) {
  if (input.record !== null) throw new RangeError('Source window has no verifiable raw count');
  const { layout, observedShares: members, observedMetrics: values, logo } = input.display;
  validateMetrics(values);
  const shares = nftracerProjectRoles.map(role => members[role]);
  if (!shares.every(n => n !== null && finite(n) && n >= 0 && n <= 1) ||
      Math.abs(shares.reduce<number>((sum, n) => sum + (n ?? 0), 0) - 1) > 1e-6) {
    throw new RangeError('Published pie fractions must sum to 1');
  }
  return { layout, members, values, logo, total: null, projectName: undefined };
}

function drawSlice(center: Point, outer: number, inner: number, start: number, sweep: number) {
  const arc = (a: number, b: number) => annularPath(center[0], center[1], outer, inner, a, b);
  return sweep > 359.999999 ? arc(start, start + 180) + ' ' + arc(start + 180, start + 360) : arc(start, start + sweep);
}

function drawLogo(logo: Logo | undefined, layout: Layout) {
  if (!logo) return [];
  const { palette, rows } = logo;
  if (!Array.isArray(palette) || palette.length > 64 || !palette.every(color => /^#[0-9a-f]{6}$/i.test(color)) ||
      !Array.isArray(rows) || !rows.length || rows.length > 64 || !Array.isArray(rows[0]) ||
      rows[0].length < 1 || rows[0].length > 64 || !rows.every(row => Array.isArray(row) &&
        row.length === rows[0].length && row.every(n => Number.isInteger(n) && n >= 0 && n <= palette.length))) {
    throw new RangeError('Invalid project icon cell');
  }
  const size = layout.logoRadius * 1.22 / Math.hypot(rows.length, rows[0].length);
  const [cx, cy] = layout.logoCenter;
  const [x0, y0, width, height] = layout.logoBounds ??
    [cx - size * rows[0].length / 2, cy - size * rows.length / 2, size * rows[0].length, size * rows.length];
  const w = width / rows[0].length, h = height / rows.length;
  return rows.flatMap((row: readonly number[], y) => row.flatMap((color, x) => color > 0 ? [{ x: x0 + x * w, y: y0 + y * h,
    width: w + .01, height: h + .01, fill: palette[color - 1] }] : []));
}

export function nftracerProjectStatusGeometry(data: NFTracerProjectStatusInput) {
  if (!data || !validTuple(data.frame, 2) || data.frame.some(v => v < 24 || v > 2048) ||
      (data.inputKind !== 'record' && data.inputKind !== 'display-proxy')) throw new RangeError('Invalid project status canvas');
  const input = data.inputKind === 'record' ? fromRecord(data.record, data.frame) : fromDisplay(data);
  const { layout, members, values } = input;
  if (!layout || ![layout.center, layout.pieCenter, layout.logoCenter].every(v => validTuple(v, 2)) ||
      ![layout.outerRadius, layout.pieRadius, layout.innerRadius, layout.logoRadius, layout.outerStroke].every(n => finite(n) && n > 0) ||
      layout.logoRadius >= layout.pieRadius || layout.pieRadius >= layout.innerRadius || layout.innerRadius >= layout.outerRadius ||
      layout.logoBounds !== undefined && !validTuple(layout.logoBounds, 4)) throw new RangeError('Invalid concentric project status layout');
  const arcs = metrics.map(({ id, start, color, label }) => {
    const value = values[id];
    const sweep = 90 * (value ?? 0);
    return { id, label, start, color, value, sweep, d: drawSlice(layout.center, layout.outerRadius, layout.innerRadius, start, sweep) };
  });
  let start = -90;
  const slices = nftracerProjectRoles.flatMap(role => {
    const share = members[role];
    if (share === null || share === 0) return [];
    const sweep = 360 * share;
    const d = drawSlice(layout.pieCenter, layout.pieRadius, 0, start, sweep);
    start += sweep;
    return [{ role, color: roleColor[role], share, sweep, d }];
  });
  const dividers = metrics.map(({ start, id }) => ({ id, from: polar(...layout.center, layout.innerRadius, start),
    to: polar(...layout.center, layout.outerRadius, start) }));
  return { frame: data.frame, inputKind: data.inputKind, layout, arcs, slices, dividers, total: input.total,
    projectName: input.projectName, logoCells: drawLogo(input.logo, layout),
    guides: data.inputKind === 'display-proxy' ? drawGuides(data.display.publicationGuides) : null };
}
