import { annularPath } from './smartadp.ts';

export interface CreatorRadialCell {
  value: number;
  weight: number;
  color: string;
}

export interface CreatorRadialLayer {
  base: number;
  scale: number;
  start: number;
  span: number;
  gap: number;
  inward?: boolean;
  cells: CreatorRadialCell[];
}

export interface GlyphCreatorRadialData {
  frame: [number, number];
  center: [number, number];
  layers: CreatorRadialLayer[];
  guides: { radius: number; start: number; span: number; width: number; color: string }[];
  discs: { center: [number, number]; radius: number; color: string; border: string; borderWidth: number; beforeLayers?: boolean }[];
}

const positive = (number: number) => Number.isFinite(number) ? Math.max(0, number) : 0;

function sector(center: [number, number], outer: number, inner: number, start: number, end: number) {
  if (end - start < 359.999) return annularPath(...center, outer, inner, start, end);
  const mid = (start + end) / 2;
  return annularPath(...center, outer, inner, start, mid) + ' ' + annularPath(...center, outer, inner, mid, end);
}

export function radialLayerSectors(center: [number, number], layer: CreatorRadialLayer) {
  const weights = layer.cells.map(cell => positive(cell.weight));
  const total = weights.reduce((a, b) => a + b, 0);
  const span = Math.min(360, positive(layer.span));
  const base = positive(layer.base);
  let angle = layer.start;
  return layer.cells.flatMap((cell, index) => {
    const sweep = total > 0 ? span * weights[index] / total : 0;
    const start = angle + Math.min(positive(layer.gap), sweep) / 2;
    const end = angle + sweep - Math.min(positive(layer.gap), sweep) / 2;
    angle += sweep;
    const amount = positive(cell.value) * positive(layer.scale);
    const outer = layer.inward ? base : base + amount;
    const inner = layer.inward ? Math.max(0, base - amount) : base;
    if (end <= start || outer <= inner) return [];
    return [{
      index, outer, start, end, color: cell.color,
      path: sector(center, outer, inner, start, end),
    }];
  });
}

export function radialGuides(data: GlyphCreatorRadialData) {
  return data.guides.map(guide => ({
    ...guide,
    path: sector(data.center, guide.radius + guide.width / 2,
      Math.max(0, guide.radius - guide.width / 2), guide.start, guide.start + guide.span),
  }));
}
