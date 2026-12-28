import { annularPath } from '../_shared/smartadp.ts';

export interface GlyphCreatorCancerData {
  name: string;
  cases: number[];
  risk: number;
  populationRatio: number;
  frame: [number, number];
  center: [number, number];
  radius: number;
  base: number;
  barHeight: number;
  heights?: number[];
  start: number;
  span: number;
  gap: number;
  riskColor: string;
  barColor: string;
}

const published = { cases: [16.8, 4.1, 8.4, 3, 2.9], risk: 13.7, populationRatio: .83 };
const sectorHeights = [1, .176, .451, .084, .08];
const positive = (value: number) => Number.isFinite(value) ? Math.max(0, value) : 0;

function riskTint(risk: number, anchor: string) {
  const amount = Math.min(1, (risk - published.risk) / (risk >= published.risk ? 100 - published.risk : -published.risk));
  const end = risk >= published.risk ? [148, 0, 50] : [255, 249, 251];
  const channels = [1, 3, 5].map((offset, index) => {
    const base = parseInt(anchor.slice(offset, offset + 2), 16);
    return Math.round(base + amount * (end[index] - base));
  });
  return `rgb(${channels.join(' ')})`;
}

export function cancerGlyph(data: GlyphCreatorCancerData) {
  const ratios = data.cases.map(positive);
  const sum = ratios.reduce((total, value) => total + value, 0);
  const span = Math.min(359.9, positive(data.span));
  const gaps = Math.max(0, ratios.filter(Boolean).length - 1);
  const gap = Math.min(positive(data.gap), span / Math.max(1, gaps + 1));
  const available = span - gap * gaps;
  const base = Math.max(.01, positive(data.base));
  let bearing = data.start;
  const sectors = ratios.flatMap((value, index) => {
    if (!value || !span) return [];
    const end = bearing + available * value / sum;
    const height = positive(data.barHeight) * (data.heights?.[index] ?? sectorHeights[index] ?? .451)
      * value / (published.cases[index] ?? 8.4);
    const outer = base + height;
    const start = bearing;
    const path = annularPath(...data.center, outer, base, start, end);
    bearing = end + gap;
    return [{ index, path, start, end, outer }];
  });
  return {
    radius: positive(data.radius) * positive(data.populationRatio) / published.populationRatio,
    color: riskTint(positive(data.risk), data.riskColor),
    sectors,
  };
}
