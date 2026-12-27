export interface CompoundProperty {
  name?: string;
  radius: number;
  influences: number[];
}

export interface SemiConLensData {
  frame: [number, number];
  center: [number, number];
  baseRadius: number;
  strokeWidth: number;
  clusterColor: string;
  barColor: string;
  rotation?: number;
  properties: CompoundProperty[];
  evidence?: { nativeOrigin: [number, number] };
}

export type SemiConLensAlternative =
  | { mode: 'radar'; frame: [number, number]; center: [number, number]; radius: number;
      values: number[]; solidMarkers: boolean[] }
  | { mode: 'paired-arcs'; frame: [number, number]; center: [number, number];
      sectors: { start: number; end: number; inner: number; outer: number }[] };

export function radialBarLayout(base: number, properties: readonly CompoundProperty[], rotation = 0) {
  const sectorAngle = 360 / properties.length;
  return properties.map((property, sector) => {
    const start = -90 - sectorAngle / 2 + sector * sectorAngle + rotation;
    const end = start + sectorAngle;
    const step = sectorAngle / property.influences.length;
    const bars = property.influences.map((value, index) => {
      const tip = Math.max(0, 1 + value) * base;
      return {
        start: start + index * step,
        end: start + (index + 1) * step,
        inner: Math.min(base, tip),
        outer: Math.max(base, tip),
      };
    });
    return { start, end, radius: Math.max(0, property.radius) * base, bars };
  });
}
