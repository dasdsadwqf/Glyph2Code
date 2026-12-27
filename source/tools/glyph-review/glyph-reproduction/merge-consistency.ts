type Base = { values: readonly number[]; frame: number; outline?: number; delta?: number };

export type MergeConsistencyData = Base & (
  { mode: 'member' | 'quantiles' }
  | { mode: 'deviation'; tone: 'blue' | 'gray'; core: number; layerOpacity: number }
);

const quantileColors = ['#386cb0', '#feff99', '#fdc085', '#beaed4', '#7fc97f'];
const bounded = (value: number, limit: number) =>
  Number.isFinite(value) ? Math.max(0, Math.min(limit, value)) : 0;

export function consistencyLayers(data: MergeConsistencyData) {
  const layer = (radius: number, color: string, opacity = 1, outline = 0) =>
    ({ radius: bounded(radius, 1), color, opacity, outline });

  if (data.mode === 'deviation') {
    const color = data.tone === 'gray' ? '#323232' : '#367eb8';
    return [
      layer(data.core, color),
      ...data.values.map(value => layer(value, color, bounded(data.layerOpacity, 1))),
    ].filter(circle => circle.radius>0);
  }
  if (data.mode === 'member') {
    return [layer(data.values[0], '#367eb8', 1, data.outline ?? 0)].filter(circle => circle.radius>0);
  }
  let previous = 0;
  return quantileColors.map((color, i) => {
    const radius = Math.max(previous, bounded(data.values[i], 1));
    const circle = layer(radius, color, 1, data.outline ?? 0);
    const visible = radius>previous;
    previous = radius;
    return { circle, visible };
  }).filter(({ visible }) => visible).map(({ circle }) => circle).reverse();
}
