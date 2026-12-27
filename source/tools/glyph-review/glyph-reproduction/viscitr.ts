export const participants = {
  L1: '#8c3bff', L2: '#e6a500', P1: '#00acc6', P2: '#ff7ed1', P3: '#005659', P4: '#a17569',
} as const;
export const usageLabels = ['低', '中', '高'] as const;
export const featureNames = {
  poi: '兴趣地点', priority: '类别优先级', map: '地图', ratings: '评分', trend: '趋势', sentiment: '情感',
} as const;
export const hotelCategories = [
  { name: '位置', color: '#1f77b4', pale: '#ddebf4' },
  { name: '性价比', color: '#ff7f0e', pale: '#ffecdb' },
  { name: '客房', color: '#9467bd', pale: '#efe8f5' },
  { name: '服务', color: '#17becf', pale: '#dcf5f8' },
  { name: '整洁度', color: '#bcbd22', pale: '#f5f5de' },
  { name: '睡眠质量', color: '#e377c2', pale: '#fbebf6' },
] as const;
export interface UsageData {
  mode: 'usage';
  participant: keyof typeof participants;
  usage: 0 | 1 | 2;
  feature: keyof typeof featureNames;
  level: 1 | 2 | 3 | null;
}
export interface HotelData {
  mode: 'hotel';
  weights: number[];
  ratings: number[];
  minimums: number[];
  showAverage: boolean;
  printedAverage: number | null;
}
const positive = (value: number) => Number.isFinite(value) ? Math.max(0, value) : 0;

export function projectHotelRating(weights: readonly number[], ratings: readonly number[], minimums: readonly number[]) {
  const sectors = [];
  const total = weights.reduce((sum, weight) => sum+positive(weight), 0);
  let angle = -90;
  let weightedSum = 0;
  for (const [index, rawWeight] of weights.entries()) {
    const weight = positive(rawWeight);
    if (weight === 0) continue;
    const rating = Math.min(5, positive(ratings[index]));
    const minimum = Math.min(rating, positive(minimums[index]));
    const end = angle + 360*weight/total;
    sectors.push({ index, start: angle, end, rating, minimum });
    angle = end;
    weightedSum += weight*rating;
  }
  return { sectors, average: total > 0 ? weightedSum/total : null };
}
