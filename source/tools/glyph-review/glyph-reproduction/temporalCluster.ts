export type ClusterHighlight = 'orange' | 'blue' | 'red' | 'purple';
type Rectangle = [number, number, number, number];

export interface TemporalClusterData {
  panel: 'network' | 'comparison';
  reference: Rectangle;
  tile: Rectangle;
  active: number;
  comparison: number | null;
  count: number | null;
  highlight: ClusterHighlight | null;
  values: number[];
}

export const clusterHighlights = { orange: '#e88028', blue: '#087db8', red: '#f13b23', purple: '#694197' };

const colors = [
  { score: 0, rgb: [255, 255, 255] },
  { score: 0.54, rgb: [150, 206, 144] },
  { score: 0.80, rgb: [99, 187, 96] },
  { score: 1, rgb: [60, 151, 69] },
];

function unit(value: number) {
  return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
}

export function similarityColor(value: number) {
  const score = unit(value);
  const upper = colors.findIndex(entry => entry.score >= score);
  if (upper === 0) return [...colors[0].rgb];
  const start = colors[upper-1];
  const end = colors[upper];
  const blend = (score-start.score)/(end.score-start.score);
  return start.rgb.map((channel, i) => Math.round(channel + blend*(end.rgb[i]-channel)));
}

export function trendPath(values: number[], [x, y, width, height]: Rectangle) {
  const intervals = Math.max(1, values.length-1);
  return values.map((value, i) => {
    const px = Number((x+i/intervals*width).toFixed(3));
    const py = Number((y+(1-unit(value))*height).toFixed(3));
    return `${i === 0 ? 'M' : 'L'}${px} ${py}`;
  }).join(' ');
}
