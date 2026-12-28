export interface RobustnessValues {
  member: number;
  reference: number;
  weights: number[];
  innerRatio: number;
  outerRatio?: number;
  representative: boolean;
  layout: 'inner' | 'outer' | 'rings';
  bandOrder: number[];
}

export const robustnessPalette = ['#7570b3', '#da5f02', '#1b9d77', '#e72989', '#66a61e'];
const ratio = (value: number) => Math.max(0, Math.min(1, value));

export function projectRobustness(input: RobustnessValues, radius: number) {
  const weights = input.weights.map(weight => Number.isFinite(weight) ? Math.max(0, weight) : 0);
  const sorted = weights.map((_, index) => index).sort((a, b) => weights[b] - weights[a]);
  const ringLayout = input.layout === 'rings';
  const outerLayout = input.layout === 'outer';
  const order = ringLayout ? [...input.bandOrder, ...sorted] : [input.reference, ...sorted];
  const clusters = [...new Set(order)].filter(cluster => weights[cluster] > 0);
  const total = clusters.reduce((sum, cluster) => sum + weights[cluster], 0);
  const core = outerLayout ? 0 : radius * ratio(input.innerRatio);
  const limit = outerLayout ? radius * ratio(input.outerRatio ?? 0.83) : radius;
  const boundary = (fraction: number) => Math.sqrt(core ** 2 + fraction * (limit ** 2 - core ** 2));
  let cumulative = 0;
  const bands = clusters.map(cluster => {
    const start = cumulative / total;
    cumulative += weights[cluster];
    const end = cumulative / total;
    return { cluster, start: start > 0 ? -360 * start : 0,
      end: -360 * end, full: clusters.length === 1,
      inner: ringLayout ? boundary(start) : core, outer: ringLayout ? boundary(end) : limit };
  });
  return { core, bands };
}
