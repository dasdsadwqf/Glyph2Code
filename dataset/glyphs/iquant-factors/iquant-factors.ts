import factorPalette from './iquant-factor-palette.json' with { type: 'json' };

export interface Factor {
  type: number;
  importance: number;
  sensitivity: number;
  x: number;
  distance: number;
}

export interface FactorMonth {
  month: string;
  frame: [number, number, number, number];
  dateX: number;
  baseline: number;
  radiusScale: number;
  factors: Factor[];
}

export const factorColors = factorPalette.map(rgb => `rgb(${rgb.join(', ')})`);

export function projectFactor(factor: Factor, baseline: number, radiusScale: number) {
  const importance = Number.isFinite(factor.importance) ? factor.importance : 0;
  const sensitivity = Number.isFinite(factor.sensitivity) ? factor.sensitivity : 0;
  return { cx: factor.x, cy: baseline - Math.sign(importance) * factor.distance,
    r: radiusScale * Math.abs(importance), fill: factorColors[factor.type] ?? '#808080',
    opacity: Math.min(1, Math.max(0, sensitivity)) };
}
