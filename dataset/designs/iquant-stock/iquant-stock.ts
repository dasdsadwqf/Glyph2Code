import palette from './iquant-stock-palette.json' with { type: 'json' };
import { polar } from '../_shared/smartadp.ts';

type Line = [number, number, number, number];

export interface StockBand {
  inner: number;
  area: number;
}

export interface StockSector {
  type: number;
  colored: StockBand | null;
  other: StockBand | null;
  dividers: Line[];
}

export interface StockRing {
  x: number;
  y: number;
  bias: number;
  sectors: StockSector[];
}

export interface StockGlyph {
  frame: [number, number];
  x: number;
  baseline: number;
  barOffset?: number;
  rise: number;
  relativeError: number;
  priceScale: number;
  errorScale: number;
  radialScale: number;
  rings: StockRing[];
}

export const stockColors = palette.map(rgb => `rgb(${rgb.join(', ')})`);

const positive = (value: number) => Number.isFinite(value) ? Math.max(0, value) : 0;

export function stockBar(data: StockGlyph) {
  const height = positive(Math.abs(data.rise)) * data.priceScale;
  const width = positive(data.relativeError) * data.errorScale;
  return { x: data.x-width/2, y: data.baseline+(data.barOffset ?? 0)-height/2, width, height,
    fill: stockColors[data.rise >= 0 ? 6 : 7] };
}

export function stockRadius(inner: number, area: number, scale: number) {
  return Math.sqrt(inner ** 2 + positive(area) * scale ** 2);
}

export function stockSectorClip(type: number, radius: number, gap: number) {
  const start = -120 + 60 * type;
  const tip = polar(0, 0, 2 * gap, start + 30);
  const a = polar(0, 0, radius * 2, start);
  const b = polar(0, 0, radius * 2, start + 60);
  const edgeA = polar(a.x, a.y, gap, start + 90);
  const edgeB = polar(b.x, b.y, gap, start - 30);
  return [tip, edgeA, edgeB].map(p => `${p.x},${p.y}`).join(' ');
}
