type Point = [number, number];
type Box = [number, number, number, number];
type Pair<T> = [T, T];
type Kind = 'crossover' | 'mutation';

export interface ParetoTrackerIndividual {
  id: string;
  decision: number[];
  objective: number[];
  generationalDistance?: number | null;
}

type CrossOffspring = ParetoTrackerIndividual & { perturbation: number | null };
export type ParetoTrackerOperationRecord = { references: number[][] | null } & (
  { kind: 'crossover'; parents: Pair<ParetoTrackerIndividual>; offspring: Pair<CrossOffspring> }
  | { kind: 'mutation'; offspring: ParetoTrackerIndividual; mutated: ParetoTrackerIndividual; changeDomains: Point[] }
);

type AuthorScale = { qualityDomain: Point; cssToFrame?: number } & (
  { kind: 'crossover'; haloDomain: Point } | { kind: 'mutation' }
);

export type ParetoTrackerOperationScale = { decision: number } & (
  { quality: number; perturbation: number; author?: undefined } | { author: AuthorScale }
);

interface Paint { fill: string; stroke?: string; strokeWidth?: number }
interface PaintBox extends Paint { box: Box }
interface Line { from: Point; to: Point; stroke: string; strokeWidth: number }
interface Ring { radius: number; stroke: string; strokeWidth: number; dash: number; gap: number }
interface Halo { radius: number; color: string; opacity: number; softness: number }
interface Marker extends Paint {
  role: 'parent' | 'offspring' | 'mutated';
  center: Point;
  radius: number;
  ring: Ring | null;
  halo: Halo | null;
}
interface Label { text: string; position: Point; size: number; fill: string; anchor?: 'start' | 'middle'; weight?: number }
interface Leader extends Line { tip: [Point, Point, Point] }

export interface ParetoTrackerOperationDisplay {
  kind: Kind;
  frame: Point;
  transform?: [number, number, number, number];
  background: string;
  plate: PaintBox & { radius: number };
  panels: PaintBox[];
  dividers: Line[];
  link: { stroke: string; strokeWidth: number; gradientTo?: string };
  markers: Marker[];
  bars: PaintBox[];
  ids: Label[];
  labels?: Label[];
  leaders?: Leader[];
}

export type ParetoTrackerOperationData =
  | { inputKind: 'record'; record: ParetoTrackerOperationRecord; scale: ParetoTrackerOperationScale }
  | { inputKind: 'display-proxy'; display: ParetoTrackerOperationDisplay };

interface Derived {
  distance: number;
  qualities: (number | null)[];
  changes: number[] | null;
  normalizedChanges: number[] | null;
}

const expectedRoles = {
  crossover: ['parent', 'parent', 'offspring', 'offspring'],
  mutation: ['offspring', 'mutated'],
} as const;

function bounded(value: number, min: number, max: number) {
  if (!Number.isFinite(value) || value < min || value > max) throw Error('Display value exceeds safe bounds');
}

function coordinate(point: Point) {
  if (!Array.isArray(point) || point.length !== 2) throw Error('Invalid display coordinates');
  point.forEach(value => bounded(value, -8192, 8192));
}

function color(value: string) {
  if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) throw Error('Colors must be six-digit RGB values');
}

function checkPaint(mark: Paint) {
  color(mark.fill);
  if (mark.stroke !== undefined) color(mark.stroke);
  if (mark.strokeWidth !== undefined) bounded(mark.strokeWidth, 0, 512);
}

function checkBox(mark: PaintBox) {
  if (!Array.isArray(mark.box) || mark.box.length !== 4) throw Error('Invalid rectangle coordinates');
  coordinate([mark.box[0], mark.box[1]]);
  bounded(mark.box[2], 0, 8192);
  bounded(mark.box[3], 0, 8192);
  checkPaint(mark);
}

function checkLine(line: Line) {
  coordinate(line.from);
  coordinate(line.to);
  color(line.stroke);
  bounded(line.strokeWidth, 0, 512);
}

function validateDisplay(d: ParetoTrackerOperationDisplay) {
  if (!d || (d.kind !== 'crossover' && d.kind !== 'mutation')) throw Error('Invalid operation type');
  coordinate(d.frame);
  d.frame.forEach(value => bounded(value, 1, 8192));
  if (d.transform !== undefined) {
    if (!Array.isArray(d.transform) || d.transform.length !== 4) throw Error('Invalid source window transform');
    const [sx, sy, tx, ty] = d.transform;
    bounded(sx, .01, 16);
    bounded(sy, .01, 16);
    coordinate([tx, ty]);
  }
  color(d.background);
  checkBox(d.plate);
  bounded(d.plate.radius, 0, 512);
  d.panels.forEach(checkBox);
  d.bars.forEach(checkBox);
  d.dividers.forEach(checkLine);
  color(d.link.stroke);
  bounded(d.link.strokeWidth, 0, 512);
  if (d.link.gradientTo !== undefined) color(d.link.gradientTo);
  const roles = expectedRoles[d.kind];
  if (d.markers.length !== roles.length || d.markers.some((mark, index) => mark.role !== roles[index])) {
    throw Error('Node role conflicts with operation');
  }
  for (const mark of d.markers) {
    coordinate(mark.center);
    bounded(mark.radius, 0, 512);
    checkPaint(mark);
    if (mark.ring) {
      color(mark.ring.stroke);
      bounded(mark.ring.radius, 0, 512);
      bounded(mark.ring.strokeWidth, 0, 128);
      bounded(mark.ring.dash, .01, 512);
      bounded(mark.ring.gap, .01, 512);
    }
    if (mark.halo) {
      color(mark.halo.color);
      bounded(mark.halo.radius, 0, 512);
      bounded(mark.halo.opacity, 0, 1);
      bounded(mark.halo.softness, 0, 1);
    }
  }
  for (const label of [...d.ids, ...(d.labels ?? [])]) {
    if (typeof label.text !== 'string' || label.text.length > 80) throw Error('Invalid annotation text');
    coordinate(label.position);
    bounded(label.size, 1, 512);
    color(label.fill);
  }
  for (const leader of d.leaders ?? []) {
    checkLine(leader);
    if (!Array.isArray(leader.tip) || leader.tip.length !== 3) throw Error('Invalid leader arrow');
    leader.tip.forEach(coordinate);
  }
  return d;
}

function vector(value: number[], dimension: number) {
  if (!Array.isArray(value) || value.length !== dimension || dimension < 1 || dimension > 128
      || value.some(x => !Number.isFinite(x))) throw Error('Invalid vector dimension or value');
  return value;
}

function distance(a: number[], b: number[]) {
  return Math.hypot(...a.map((value, index) => value - b[index]!));
}

function authorProjection(parent: number[], axis: number[], child: number[]) {
  const relative = child.map((value, index) => value - parent[index]!);
  const position = relative.reduce((total, value, index) => total + value * axis[index]!, 0);
  const deviation = Math.hypot(...relative.map((value, index) => value - position * axis[index]!));
  return { position, deviation };
}

function authorRadius(gd: number, domain: Point, cap: number, exponent: number) {
  bounded(gd, 0, Number.MAX_VALUE);
  const compress = (value: number) => Math.pow(Math.min(value, cap), exponent);
  const lo = compress(domain[0]);
  const hi = compress(domain[1]);
  return hi === lo ? 11.25 : 6.5 + (compress(gd)-lo)/(hi-lo)*9.5;
}

function checkAuthorDomain(domain: Point) {
  if (!Array.isArray(domain) || domain.length !== 2) throw Error('The authors’ rendering requires a complete numeric domain');
  const [lo, hi] = domain;
  bounded(lo, 0, Number.MAX_VALUE);
  bounded(hi, lo, Number.MAX_VALUE);
}

function recordGeometry(record: ParetoTrackerOperationRecord, scale: ParetoTrackerOperationScale) {
  if (record.kind !== 'crossover' && record.kind !== 'mutation') throw Error('Invalid operation type');
  if (record.kind === 'crossover' && (record.parents.length !== 2 || record.offspring.length !== 2)) {
    throw Error('Crossover requires two parents and two offspring');
  }
  const individuals = record.kind === 'crossover'
    ? [...record.parents, ...record.offspring] : [record.offspring, record.mutated];
  bounded(scale.decision, 1e-6, 8192);
  const author = scale.author;
  const cssToFrame = author?.cssToFrame ?? 1;
  if (author) {
    if (author.kind !== record.kind) throw Error('The authors’ range must match the operation type');
    bounded(cssToFrame, .01, 16);
    checkAuthorDomain(author.qualityDomain);
    if (author.kind === 'crossover') checkAuthorDomain(author.haloDomain);
  } else {
    bounded(scale.quality, 1e-6, 8192);
    bounded(scale.perturbation, 1e-6, 8192);
  }
  const first = individuals[0]!;
  const decisions = individuals.map(i => vector(i.decision, first.decision.length));
  const objectives = individuals.map(i => vector(i.objective, first.objective.length));
  const references = record.references?.map(ref => vector(ref, first.objective.length));
  const qualities = objectives.map((o, index) => references?.length
    ? references.reduce((min, ref) => Math.min(min, distance(o, ref)), Infinity)
    : author ? individuals[index]!.generationalDistance ?? null : null);
  const primaryDistance = distance(decisions[0]!, decisions[1]!);
  const linkLength = primaryDistance * scale.decision;
  bounded(linkLength, 0, 4000);

  const changes = record.kind === 'mutation'
    ? decisions[1]!.map((value, index) => value - decisions[0]![index]!) : null;
  let normalizedChanges: number[] | null = null;
  if (record.kind === 'mutation') {
    if (!Array.isArray(record.changeDomains) || record.changeDomains.length !== first.decision.length) {
      throw Error('Mutation differences require domains for all dimensions');
    }
    normalizedChanges = changes!.map((value, index) => {
      const [lo, hi] = record.changeDomains[index]!;
      if (author) {
        const magnitude = decisions[0]![index] === 0 ? 0 : Math.abs(value);
        if (lo !== 0 || !Number.isFinite(hi) || hi < 0 || magnitude > hi) throw Error('Absolute variation exceeds this generation’s per-dimension domain');
        return hi === 0 ? 0 : Number((magnitude/hi).toFixed(6));
      }
      if (!Number.isFinite(hi - lo) || hi <= lo || value < lo || value > hi) throw Error('Variation outside normalization domain');
      return (value - lo) / (hi - lo);
    });
  }

  const radii = author ? qualities.map(value => value === null ? 0 : cssToFrame *
      (author.kind === 'crossover' ? authorRadius(value, author.qualityDomain, 3, 2) : authorRadius(value, author.qualityDomain, 30, .3)))
    : qualities.map(value => (value ?? 0) * scale.quality);
  let markerOffsets = [0, linkLength, (1/3)*linkLength, (2/3)*linkLength];
  let perturbation: number[] = [];
  if (record.kind === 'crossover') {
    if (author?.kind === 'crossover') {
      const parent = decisions[0]!;
      const axis = decisions[1]!.map((value, index) => primaryDistance ? (value-parent[index]!)/primaryDistance : 0);
      const projected = decisions.slice(2).map(child => authorProjection(parent, axis, child));
      markerOffsets = [0, linkLength, ...projected.map(point => point.position * scale.decision)];
      // The published Crossover passes GDScale as the halo scale, rather than its separate deviation scale.
      perturbation = projected.map(point => cssToFrame * authorRadius(point.deviation, author.haloDomain, 30, .3));
    } else if (!scale.author) {
      perturbation = record.offspring.map(o => (o.perturbation ?? 0) * scale.perturbation);
    }
  }
  for (const value of [...radii, ...perturbation]) bounded(value, 0, 512);
  for (const value of markerOffsets) bounded(value, -4000, 4000);
  const left = Math.min(0, ...markerOffsets);
  const right = Math.max(...markerOffsets);
  const authorBarHeight = author?.kind === 'mutation' ? 40*cssToFrame : 0;
  const authorMarkerRadius = author ? 6*cssToFrame : 0;
  const pad = Math.ceil(Math.max(24, authorMarkerRadius, authorBarHeight/2, ...radii, ...perturbation)) + 12;
  const y = pad + 5;
  const barWidth = 17*cssToFrame;
  const barLeft = 2 * pad + (right-left) + 10;
  const width = barLeft + (normalizedChanges?.length ?? 0) * barWidth + 12;
  const height = 2 * y + 23;
  const roles = expectedRoles[record.kind];
  const markers = individuals.map((_, index): Marker => {
    const role = roles[index]!;
    const x = pad + markerOffsets[index]! - left;
    const ring = radii[index]!;
    const halo = perturbation[index - 2] ?? 0;
    return {
      role, center: [x, y], radius: author ? cssToFrame*(role === 'offspring' && record.kind === 'crossover' ? 1 : 6)
        : role === 'offspring' && record.kind === 'crossover' ? 2.5 : 5,
      fill: role === 'parent' ? '#bde6b3' : role === 'offspring' ? '#c2a2dc' : '#f8bf7a',
      stroke: '#657082', strokeWidth: 1,
      ring: ring ? { radius: ring, stroke: '#6d6682', strokeWidth: 1.2, dash: 1.3, gap: 1.3 } : null,
      halo: halo ? { radius: halo, color: '#b376dd', opacity: .34, softness: 1 } : null,
    };
  });
  const bars = (normalizedChanges ?? []).map((value, index): PaintBox => {
    const height = author ? (value > 0 ? authorBarHeight*(.05 + .95*value) : 0) : 35*value;
    return { box: [barLeft + index*barWidth, y + (author ? authorBarHeight/2 : 18) - height, 14*cssToFrame, height], fill: '#e8cca7' };
  });
  const display: ParetoTrackerOperationDisplay = {
    kind: record.kind, frame: [Math.ceil(width), height], background: '#ffffff',
    plate: { box: [1, 1, width - 2, height - 2], radius: 9, fill: '#eef2fb', stroke: '#a1a1ab', strokeWidth: 1 },
    panels: [], dividers: [], link: { stroke: '#aab9c9', strokeWidth: 2 }, markers, bars,
    ids: individuals.map((item, index): Label => ({
      text: item.id, position: [markers[index]!.center[0], y + pad + 8], size: 10, fill: '#30303a', anchor: 'middle',
    })),
  };
  const derived: Derived = { distance: primaryDistance, qualities, changes, normalizedChanges };
  return { ...validateDisplay(display), derived };
}

export function paretoTrackerOperationGeometry(data: ParetoTrackerOperationData) {
  if (data?.inputKind === 'display-proxy') return { ...validateDisplay(data.display), derived: null };
  if (data?.inputKind === 'record') return recordGeometry(data.record, data.scale);
  throw Error('Identify input as an actual record or a published display proxy');
}
