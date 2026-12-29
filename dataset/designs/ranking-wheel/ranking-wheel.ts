type Vec2 = [number, number];
type RankLink = [number, number, number];
type ComparisonLayer = { color: string; edges: RankLink[] };

export const occurrenceNodeRadius = 7.6;

export interface RankingWheel {
  frame: Vec2;
  center: Vec2;
  radii: Vec2;
  phase: number;
  nodeCount: number;
  edges: RankLink[];
  baselineEdges?: RankLink[];
  comparisonLayers?: ComparisonLayer[];
  nodeInk?: number[];
  nodeOccurrence?: number[];
  nodePositionAgreement?: (number | null)[];
  directed?: boolean;
  sourceEvidence?: { xref: number; nativeBox: [number, number, number, number]; grid: Vec2 };
}

export type RankingOrders = Pick<RankingWheel, 'frame' | 'center' | 'radii' | 'phase'> & {
  rankings: readonly (readonly string[])[];
  comparisonColors: readonly string[];
  positionAgreement?: Readonly<Partial<Record<string, number | null>>>;
};

export function rankingWheelFromOrders(input: RankingOrders) {
  const [base, ...comparisons] = input.rankings;
  if (!base?.length) throw new RangeError('Reference ranking requires at least one entry.');
  if (input.comparisonColors.length !== comparisons.length ||
      !input.comparisonColors.every(color => /^#[0-9a-f]{6}$/i.test(color))) {
    throw new RangeError('Each comparison ranking needs a hex color.');
  }

  const indices = new Map<string, number>();
  const counts = new Map<string, number>();
  for (const order of input.rankings) {
    if (new Set(order).size !== order.length || order.some(item => typeof item !== 'string' || !item.trim())) {
      throw new RangeError('Each item in a ranking needs a unique ID.');
    }
    for (const item of order) {
      if (!indices.has(item)) indices.set(item, indices.size);
      counts.set(item, (counts.get(item) ?? 0) + 1);
    }
  }
  const nodeIds = [...indices.keys()];
  const rankLinks = (order: readonly string[]): RankLink[] =>
    order.slice(1).map((item, i) => [indices.get(order[i])!, indices.get(item)!, 1]);
  const agreement = input.positionAgreement;
  const nodePositionAgreement = nodeIds.map(id => {
    const value = agreement && Object.hasOwn(agreement, id) ? agreement[id] : null;
    if (value == null) return null;
    if (!Number.isFinite(value) || value < 0 || value > 1) throw new RangeError('Position consistency must be in 0–1.');
    return value;
  });
  return {
    frame: input.frame, center: input.center, radii: input.radii, phase: input.phase,
    nodeCount: nodeIds.length, nodeIds, directed: true, edges: [],
    baselineEdges: rankLinks(base),
    comparisonLayers: comparisons.map((order, i) => ({ color: input.comparisonColors[i], edges: rankLinks(order) })),
    nodeOccurrence: nodeIds.map(id => counts.get(id)! / input.rankings.length),
    nodePositionAgreement,
  } satisfies RankingWheel & { nodeIds: string[] };
}

export function rankingSegments(data: RankingWheel) {
  const n = Math.max(0, Math.floor(data.nodeCount));
  const nodes = Array.from({ length: n }, (_, index): Vec2 => {
    const angle = data.phase + index * Math.PI * 2 / n;
    return [data.center[0] + Math.cos(angle) * data.radii[0],
            data.center[1] + Math.sin(angle) * data.radii[1]];
  });
  const links = (rows: RankingWheel['edges']) => rows.flatMap(([from, to, strength]) => {
    const start = nodes[from];
    const end = nodes[to];
    if (!start || !end || from === to) return [];
    if (!data.directed) return [{ start, end, strength }];
    const dx = end[0]-start[0], dy = end[1]-start[1];
    const factor = Math.min(.43, 8.4/Math.hypot(dx,dy));
    const a: Vec2 = [start[0]+dx*factor,start[1]+dy*factor];
    const b: Vec2 = [end[0]-dx*factor,end[1]-dy*factor];
    return [{ start: a, end: b, strength }];
  });
  const positionOverlays = nodes.flatMap(([x, y], node) => {
    const agreement = data.nodePositionAgreement?.[node];
    if (typeof agreement !== 'number' || !Number.isFinite(agreement) || agreement <= 0) return [];
    return [{ node, x, y, radius: Math.min(1, agreement) * occurrenceNodeRadius }];
  });
  const comparisonLayers = data.comparisonLayers?.map(layer => ({ color: layer.color, lines: links(layer.edges) })) ?? [];
  return { nodes, edges: links(data.edges), baselineEdges: links(data.baselineEdges ?? []), positionOverlays, comparisonLayers };
}

export function occurrenceSector(x: number, y: number, radius: number, value: number) {
  const angle = Math.max(0, Math.min(.9999, value)) * 2*Math.PI;
  return `M ${x} ${y} l ${radius} 0 A ${radius} ${radius} 0 ${angle>Math.PI ? 1 : 0} 1
    ${x+Math.cos(angle)*radius} ${y+Math.sin(angle)*radius} Z`;
}
