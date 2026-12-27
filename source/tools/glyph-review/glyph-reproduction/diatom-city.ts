export const regionColors = {
  northeast: '#1f77b4',
  midwest: '#ff7f0e',
  southwest: '#2ca02c',
  'west-coast': '#d62728',
} as const;

export type CityDiatom = {
  name: string;
  region: keyof typeof regionColors;
  area: number;
  population: number;
  bike: number;
  transit: number;
  walk: number;
  variant: 'wave' | 'stars';
};

type Measurements = Pick<CityDiatom, 'area' | 'population'>;
type Point = readonly [number, number];

function normalized(value: number, min: number, max: number) {
  return Math.max(0, Math.min(1, ((Number(value) || 0) - min) / (max - min)));
}

export function dropEncoding(row: Measurements) {
  return { angle: 180 * normalized(row.population, 385810, 8537673),
    radius: 5.2 + 5.8 * normalized(row.area, 214, 1345) };
}

export function hexagonEncoding(row: Measurements) {
  return { angle: 180 * normalized(row.area, 214, 1345),
    opacity: .3 + .4 * normalized(row.population, 385810, 8537673) };
}

export function scoreRotation(value: number) {
  return 180 * normalized(value, 29, 89);
}

export function waveAmplitude(value: number, floor = 3, span = 14.6) {
  return floor + span * normalized(value, 29, 89);
}

export function vertices(tips: number, radius: number, inset?: number) {
  const n = inset === undefined ? tips : 2 * tips;
  return Array.from({ length: n }, (_, i) => {
    const a = i * 2 * Math.PI / n;
    const r = i % 2 && inset !== undefined ? radius * inset : radius;
    return `${r * Math.cos(a)},${r * Math.sin(a)}`;
  }).join(' ');
}

export function mobilityWave(start: Point, end: Point, amplitude: number, cycles: number) {
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const length = Math.hypot(dx, dy);
  return Array.from({ length: 65 }, (_, i) => {
    const t = i / 64;
    const d = Math.sin(t * 2 * Math.PI * cycles) * amplitude;
    return `${start[0] + dx * t - dy * d / length},${start[1] + dy * t + dx * d / length}`;
  }).join(' ');
}
