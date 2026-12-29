export const paretoObjectives = [
  { label: 'Air quality', fill: '#e6ab02' },
  { label: 'Economic growth', fill: '#e7298a' },
  { label: 'Cycling and walking paths', fill: '#7570b3' },
  { label: 'Safety', fill: '#d95f02' },
  { label: 'Congestion relief', fill: '#1b9e77' },
] as const;

export type ParetoRadialData = {
  values: number[];
  radius: number;
  center: [number, number];
  frame: [number, number];
  marker: 'none' | 'focus' | 'basket';
  scale?: 'proposed' | 'sqrt' | 'linear';
  palette?: string[];
};

export function objectiveRadius(value: number, scale: ParetoRadialData['scale'] = 'proposed') {
  const v = Math.max(0, Math.min(1, Number(value) || 0));
  if (scale === 'linear') return v;
  if (scale === 'sqrt') return Math.sqrt(v);
  if (v < .5) return .6 * Math.sqrt(2 * v);
  if (v < .7) return .6 + (v - .5) / 2;
  return 1 - .3 * Math.sqrt((1 - v) / .3);
}

export function polarPoint(radius: number, angle: number) {
  const theta = angle * Math.PI / 180;
  return [radius * Math.cos(theta), radius * Math.sin(theta)];
}

export function objectiveSector(value: number, radius: number, index: number, scale?: ParetoRadialData['scale']) {
  const r = radius * objectiveRadius(value, scale);
  if (r <= 0) return '';
  const from = -90 + index * 72;
  return `M0 0 L${polarPoint(r, from).join(' ')} A${r} ${r} 0 0 1 ${polarPoint(r, from + 72).join(' ')} Z`;
}
