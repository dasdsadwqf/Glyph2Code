import { annularPath, polar } from '../smartadp.ts';

export interface ProtegoCountRecord {
  firstHop: number;
  secondHop: number;
  edges: number;
}

export interface ProtegoData {
  mode: 'aggregate' | 'nodes' | 'segments';
  frame: [number, number];
  center: [number, number];
  referenceRadius: number;
  relativeSize: number;
  levels: { inner: number; outer: number; nodeRadius: number }[];
  egoRadius: number;
  egoColor: string;
  propertyColor: string;
  nestedRatio: number;
  border: string;
  borderWidth: number;
  guideWidth?: number;
  nodes: { hop: number; angle: number; span: number; degree: number; radialOffset?: number; innerOffset?: number; dotRadius?: number; hovered?: boolean }[];
  edges?: [number, number][];
  showEdges?: boolean;
  bands: { start: number; span: number; radius: number; width: number; shared: 2 | 3 }[];
  title?: string;
  titleFontSize?: number;
  titleRadius?: number;
  titleFontFamily?: string;
  countRecord?: ProtegoCountRecord;
  radiusPerNode?: number;
}

const positive = (value: number) => Number.isFinite(value) ? Math.max(0, value) : 0;
const unit = (value: number) => Math.min(1, positive(value));

// Normalized form of the authors' linear degree color scale:
// github.com/UniTuebingen-BDVA/ProtEGOnist, commit 8941a7b,
// src/components/egograph/egoGraphBundle.tsx, colorScaleAtom.
// Published figures do not provide original graph degree values.
export const egoDegreeStops = [
  [246, 233, 234], [134, 0, 40],
];
export function egoDegreeColor(value: number) {
  const amount = unit(value) * (egoDegreeStops.length - 1);
  const i = Math.min(egoDegreeStops.length - 2, Math.floor(amount));
  const f = amount - i;
  return '#' + egoDegreeStops[i].map((a, j) =>
    Math.round(a + (egoDegreeStops[i + 1][j] - a) * f).toString(16).padStart(2, '0')).join('');
}

export function egoGeometry(data: ProtegoData) {
  const {countRecord, radiusPerNode} = data;
  let radius = positive(data.referenceRadius) * Math.sqrt(positive(data.relativeSize));
  if (countRecord) {
    const {firstHop, secondHop, edges} = countRecord;
    const total = 1 + firstHop + secondHop;
    if (![firstHop, secondHop, edges, total].every(value => Number.isSafeInteger(value) && value >= 0)) {
      throw new Error('Neighbor and edge counts must be nonnegative integers. Check the total node count including the focal node.');
    }
    if (radiusPerNode === undefined || !Number.isFinite(radiusPerNode) || radiusPerNode <= 0) {
      throw new Error('Specify a valid display radius for each node.');
    }
    // Fig. 8 uses the expanded, count-dominated layout from the author's implementation.
    radius = total * radiusPerNode;
  }
  const [cx, cy] = data.center;
  const nodes = data.nodes.flatMap((node, index) => {
    const level = data.levels[node.hop - 1];
    if (!level || !Number.isFinite(node.angle)) return [];
    const outer = radius * positive(level.outer + (node.radialOffset ?? 0)), inner = radius * positive(level.inner + (node.innerOffset ?? 0));
    const span = Math.min(359.9, positive(node.span));
    return [{
      ...node, index, inner, outer, color: egoDegreeColor(node.degree),
      point: polar(cx, cy, outer, node.angle),
      nodeRadius: radius * positive(node.dotRadius ?? level.nodeRadius),
      edgePoint: polar(cx, cy, data.mode === 'nodes' ? outer : (outer + inner) / 2, node.angle),
      path: annularPath(cx, cy, outer, inner, node.angle - span / 2, node.angle + span / 2),
    }];
  });
  const bands = data.bands.map(band => {
    const outer = radius * (positive(band.radius) + positive(band.width) / 2);
    const inner = radius * Math.max(0, positive(band.radius) - positive(band.width) / 2);
    const span = 360 * unit(band.span / 360), start = Number.isFinite(band.start) ? band.start : 0;
    const path = span >= 359.999
      ? annularPath(cx, cy, outer, inner, start, start + 180) + ' ' + annularPath(cx, cy, outer, inner, start + 180, start + 360)
      : annularPath(cx, cy, outer, inner, start, start + span);
    return { ...band, outer, path, color: band.shared === 3 ? '#7b8da6' : '#c2d1e6' };
  });
  const egoRadius = radius * positive(data.egoRadius);
  const edges = (data.edges ?? []).flatMap(([source, target]) => {
    const a = nodes.find(n => n.index === source), b = nodes.find(n => n.index === target);
    return a && b ? [{ source, target, a: a.edgePoint, b: b.edgePoint }] : [];
  });
  const titleRadius = radius * positive(data.titleRadius ?? 1.07);
  const visibleBase = data.mode === 'segments' && countRecord ? egoRadius : radius + positive(data.borderWidth) / 2;
  const extent = Math.max(visibleBase, egoRadius,
    ...nodes.map(node => node.outer + (data.mode === 'nodes' ? node.nodeRadius : 0)),
    ...bands.map(band => band.outer));
  const x = Math.min(0, cx - extent), y = Math.min(0, cy - extent,
    data.title ? cy - titleRadius - positive(data.titleFontSize ?? 12) : cy);
  const right = Math.max(data.frame[0], cx + extent), bottom = Math.max(data.frame[1], cy + extent);
  return { radius, egoRadius, nodes, bands, edges,
    guides: data.levels.map(level => radius * positive(level.outer)),
    frame: [x, y, right - x, bottom - y],
    titlePath: `M ${cx - titleRadius} ${cy} A ${titleRadius} ${titleRadius} 0 0 1 ${cx + titleRadius} ${cy}`,
  };
}
