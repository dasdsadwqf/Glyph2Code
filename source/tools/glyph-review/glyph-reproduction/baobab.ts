export const baobabClasses = [
  ['window', '#693f97'], ['foliage', '#e21e25'], ['brickface', '#1977b3'],
  ['grass', '#b2d78a'], ['cement', '#f57e20'], ['sky', '#8bc63f'], ['path', '#a6cee3'],
] as const;

export const splitRanks = [
  { color: '#42b649', pitch: 11 }, { color: '#6fbe44', pitch: 15 },
  { color: '#a5ce39', pitch: 20 }, { color: '#cc7c29', pitch: 31 },
  { color: '#cc2a26', pitch: 45 },
] as const;

type Box = [number, number, number, number];
interface SplitBar {
  kind: number;
  side: -1 | 1;
  y: number;
  height: number;
  extent: number;
  gap: number;
}
interface SplitPoint {
  x: number;
  value: number;
  bars: SplitBar[];
}
export interface BaobabDistribution {
  attribute: string;
  frame: Box;
  baseline: number[];
  order: number[];
  counts: number[][];
  splits: SplitPoint[];
}
interface Card {
  reference: Box;
  card: Box;
  title: string;
}
export type BaobabData = Card & (
  { mode: 'node'; distribution: BaobabDistribution | null; bar: Box; weights: number[] }
  | { mode: 'rank'; distribution: BaobabDistribution; rank: 1 | 2 | 3 | 4 | 5 }
);

export function shareSegments(values: number[], width: number) {
  const weights = values.map(weight => Number.isFinite(weight) ? Math.max(0, weight) : 0);
  const total = weights.reduce((sum, value) => sum + value, 0);
  let x = 0;
  if (!total) return [];
  return weights.flatMap((value, kind) => {
    if (!value) return [];
    const segment = { kind, x, width: value / total * width };
    x += segment.width;
    return [segment];
  });
}

export function streamLayers(data: BaobabDistribution) {
  const [x, y, width, height] = data.frame;
  const bins = data.baseline.length;
  let top = data.baseline.map((value, i) =>
    [x + i / Math.max(1, bins - 1) * width, y + value * height]);
  return data.order.map(kind => {
    const bottom = top.map(([px, py], i) => [px, py + Math.max(0, data.counts[kind]?.[i] ?? 0) * height]);
    const result = { kind, top, bottom };
    top = bottom;
    return result;
  });
}
