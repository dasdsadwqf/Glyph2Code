export const pileColors = {
  blue: '#a7bbcb',
  pink: '#eacdd5',
  neutral: 'none',
} as const;

export type NetworkPileData = {
  category: keyof typeof pileColors;
  count: number;
  center: [number, number];
  radii: [number, number];
  strokeWidth: number;
  spacing: number;
  labelOffset: [number, number];
  fontSize: number;
  frame: [number, number];
};

export function pileLayerCenters(count: number, base: number, spacing: number) {
  const total = Number.isFinite(count) ? Math.max(1, Math.min(100, Math.floor(count))) : 1;
  return Array.from({ length: total }, (_, i) => base - i * spacing);
}
