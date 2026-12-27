import { polar } from './smartadp.ts';

export type TemporalDesign = 'dot' | 'line' | 'bar' | 'star' | 'stripe' | 'clock';
export interface TemporalSample {
  /** Time normalized against the shared display interval [0, 1]. */
  time: number;
  value: number;
}

const clamp = (n: number) => Math.max(0, Math.min(1, n));

export function projectTemporal(samples: readonly TemporalSample[], min: number, max: number) {
  const sorted = samples.filter(p => Number.isFinite(p.time) && Number.isFinite(p.value))
    .sort((a, b) => a.time - b.time);
  const points = sorted.map(p => ({ time: clamp(p.time), value: max > min ? clamp((p.value - min) / (max - min)) : .5 }));
  return points.map((p, i) => {
    const start = i === 0 ? 0 : (points[i - 1].time + p.time) / 2;
    const end = i === points.length - 1 ? 1 : (p.time + points[i + 1].time) / 2;
    const angle = -90 + 360 * p.time;
    const a = polar(50, 50, 47, start * 360 - 90);
    const b = polar(50, 50, 47, end * 360 - 90);
    const wedge = end - start === 1
      ? 'M50 3 A47 47 0 1 1 50 97 A47 47 0 1 1 50 3 Z'
      : `M50 50 L${a.x} ${a.y} A47 47 0 ${end - start > .5 ? 1 : 0} 1 ${b.x} ${b.y} Z`;
    return { ...p, x: 4 + p.time * 92, y: 96 - p.value * 92,
      left: 4 + start * 92, width: (end - start) * 92, angle, wedge };
  });
}

export function temporalColor(value: number) {
  // Same displayed scale used to read stripe and clock values from the paper.
  const stops = [[255, 244, 157], [225, 197, 113], [207, 152, 82],
    [178, 100, 55], [157, 48, 34]];
  const position = clamp(value) * (stops.length - 1);
  const index = Math.min(Math.floor(position), stops.length - 2);
  const fraction = position - index;
  return `rgb(${stops[index].map((start, i) => Math.round(
    start + (stops[index + 1][i] - start) * fraction,
  )).join(',')})`;
}
