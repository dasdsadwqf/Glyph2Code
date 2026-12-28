import { projectFieldArrow } from '../_shared/field-arrow.ts';

interface FireFrame {
  reference: [number, number, number, number];
  atlasSize: [number, number];
  center: [number, number];
  radius: number;
}
export type HistoricalFireData = FireFrame & (
  { mode: 'wind'; bearing: number; length: number; accent: boolean }
  | { mode: 'aggregate'; count: number; startYear: number; endYear: number; hasLargeFire: boolean }
);

export function windIndicator(bearing: number, length: number, radius: number) {
  const arrow = projectFieldArrow(bearing, length, true);
  return { angle: arrow.angle, end: radius + arrow.tip - arrow.tail };
}

const countScale = [
  { count: 0, color: [243,248,164] },
  { count: 8, color: [232,236,145] },
  { count: 35, color: [229,211,88] },
  { count: 207, color: [173,62,89] },
];

export function visibleFireCountColor(count: number) {
  const amount = Math.min(207,Math.max(0,Number.isFinite(count) ? count : 0));
  const upper = countScale.findIndex(entry => entry.count >= amount);
  if (!upper) return `rgb(${countScale[0].color.join(' ')})`;
  const a=countScale[upper-1];
  const b=countScale[upper];
  const weight=(amount-a.count)/(b.count-a.count);
  return `rgb(${a.color.map((value,i) => Math.round(value+(b.color[i]-value)*weight)).join(' ')})`;
}
