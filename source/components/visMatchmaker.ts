import { annularPath } from './smartadp.ts';

export interface WelfareData {
  frame: [number, number];
  center: [number, number];
  rootWelfare: number;
  rootScale: number;
  levels: { radius: number; thickness: number; groups: { name: string; value: number; color: string }[] }[];
}

export interface MatchingLineData {
  frame: [number, number];
  axis: [start: number, end: number, y: number];
  tickCount: number;
  tickRadius: number;
  regions: { until: number; color: string }[];
  rankScale: number;
  bandHeight: number;
  bandColor: string;
  markers: { position: number; rank: number; color: string; border: string; borderWidth: number }[];
  possibleRanges?: { range: [number, number]; halfHeight: number }[];
  label?: { name: string; position: [number, number]; popularity: number; scale: number; color: string };
  preference?: {
    start: [number, number]; pitch: number; width: number; height: number;
    states: ('matched' | 'unmatched' | 'notChosen')[];
    highlighted?: number;
    quotas: boolean[];
    quotaStart: [number, number];
  };
  queries?: { range: [number, number]; color: string; y: number; opacity: number }[];
}

const unit = (value: number) => Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
const positive = (value: number) => Number.isFinite(value) ? Math.max(0, value) : 0;

export function welfareGeometry(data: WelfareData) {
  const arcs = data.levels.flatMap((level, depth) => level.groups.map((group, index) => {
    const slot = 360 / level.groups.length;
    const start = -90 + slot * index;
    return {
      depth, index, color: group.color,
      path: annularPath(...data.center, level.radius, Math.max(0, level.radius - level.thickness),
        start, start + Math.min(359.9, slot * unit(group.value))),
    };
  }));
  return { rootRadius: data.rootScale * Math.sqrt(positive(data.rootWelfare)), arcs };
}

export function matchingLineGeometry(data: MatchingLineData) {
  const [start, end, y] = data.axis;
  const x = (value: number) => start + (end - start) * unit(value);
  const markers = data.markers.map((marker, index) => ({
    ...marker, index, x: x(marker.position), y, radius: data.rankScale * positive(marker.rank),
  })).sort((a, b) => b.radius - a.radius);
  const positions = markers.map(marker => marker.position);
  const lower = Math.min(1, ...positions);
  const upper = Math.max(0, ...positions);
  const winner = [...markers].sort((a, b) => b.position - a.position)[0];
  return {
    markers,
    ticks: Array.from({ length: Math.max(2, data.tickCount) }, (_, i) => {
      const value = i / (Math.max(2, data.tickCount) - 1);
      return { x: x(value), color: data.regions.find(region => value <= region.until)?.color ?? '#bfbfbf' };
    }),
    band: { x: x(lower), width: Math.max(0, x(upper) - x(lower)), color: data.bandColor === 'auto' ? winner?.color ?? '#999999' : data.bandColor },
    possibleRanges: data.possibleRanges?.map(item => {
      const a = x(item.range[0]), b = x(item.range[1]), h = item.halfHeight;
      return `${a - h},${y} ${a},${y - h} ${b},${y - h} ${b + h},${y} ${b},${y + h} ${a},${y + h}`;
    }) ?? [],
    queries: data.queries?.map(query => ({ ...query, start: x(query.range[0]), end: x(query.range[1]) })) ?? [],
  };
}
