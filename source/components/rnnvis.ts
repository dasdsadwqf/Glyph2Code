type Point = [number, number];

interface SequenceCluster {
  positive: number;
  negative: number;
  upperChange: number;
  lowerChange: number;
  retention?: number;
  flowColor?: string;
}

export interface RnnSequenceData {
  frame: Point;
  plot: { origin: Point; size: Point };
  maxValue: number;
  word?: { value: string; origin: Point; size: number; color: string };
  ticks?: { kind: 'positive' | 'negative'; origin: Point; size: number; color: string }[];
  clusters: SequenceCluster[];
  barStyle: { fill: string; fillOpacity: number; stroke: string; strokeWidth: number; strokeOpacity: number };
  borderOpacity: number;
  updateOpacity: number;
  updatesColor: { positive: string; negative: string };
  guide?: { height: number; width: number; pointerHeight: number; pointerColor: string; trackColor: string };
}

export interface RnnChipData {
  frame: Point;
  plot: { origin: Point; size: Point };
  units: (number | null)[];
  columns: number;
  origin: Point;
  stride: Point;
  cellSize: Point;
  borderWidth: number;
  borderOpacity: number;
  backgroundOpacity: number;
}

export interface RnnWeightedData {
  frame: Point;
  plot: { origin: Point; size: Point };
  guideHeight: number;
  stroke: string;
  strokeWidth: number;
  weighted: { weight: number; prior: number; change: number; retained: number; color: string }[];
}

export interface RnnRadialData {
  frame: Point;
  center: Point;
  inner: number;
  stroke: string;
  strokeWidth: number;
  sectors: { sweep: number; aggregate: number; prior: number; change: number; color: string; opacity: number }[];
}

const color = (value: number) => value < 0 ? '#09adff' : '#ff5b09';

export function barIntervals(cluster: Pick<SequenceCluster, 'positive' | 'negative'>, zero: number, scale: number) {
  return { top: zero - Math.max(0, cluster.positive) * scale, bottom: zero - Math.min(0, cluster.negative) * scale };
}

export function updateInterval(boundary: number, delta: number, scale: number,
  colors = { positive: '#ff5b09', negative: '#09adff' }) {
  return { y: boundary + Math.min(0, delta) * scale, height: Math.abs(delta) * scale,
    color: delta<0 ? colors.negative : colors.positive };
}

export function memoryCell(index: number, columns: number, value: number, origin: Point, stride: Point) {
  return {
    x: origin[0] + (index % columns) * stride[0],
    y: origin[1] + Math.floor(index / columns) * stride[1],
    opacity: Math.min(1, Math.abs(value)),
    color: color(value),
  };
}

export function radialSector(start: number, sweep: number, inner: number, outer: number) {
  if (outer <= inner || sweep <= 0) return '';
  const end = start + Math.min(sweep, Math.PI*2-.00001);
  const point = (a: number, r: number) => `${r*Math.cos(a)} ${r*Math.sin(a)}`;
  const large = end-start > Math.PI ? 1 : 0;
  return `M ${point(start,outer)} A ${outer} ${outer} 0 ${large} 1 ${point(end,outer)} L ${point(end,inner)} A ${inner} ${inner} 0 ${large} 0 ${point(start,inner)} Z`;
}

export function weightedColumns(data: RnnWeightedData) {
  const total = data.weighted.reduce((sum,c) => sum+Math.max(.0001,c.weight),0);
  let x = data.plot.origin[0];
  return data.weighted.map(cluster => {
    const width = data.plot.size[0] * Math.max(.0001,cluster.weight) / total;
    const column = { ...cluster, x, width, retainedWidth: width * cluster.retained };
    x += width;
    return column;
  });
}
