import stops from './vismop-palette.json' with { type: 'json' };

export interface OmicSector {
  title: string;
  average: number | null;
  values: number[];
  measured: number;
  total: number;
}

export interface VisMopData {
  mode: 'average' | 'distribution';
  frame: [number, number];
  center: [number, number];
  radius: number;
  innerRadius: number;
  splitRadius: number;
  strokeWidth: number;
  frameRadius?: number;
  frameColor?: string;
  gap: number;
  showLabels: boolean;
  sectors: OmicSector[];
}

export interface VisMopNodeData {
  variant: 'metabolite' | 'protein' | 'complex';
  frame: [number, number];
  body: [number, number, number, number];
  corner: [number, number];
  doubleOutline: boolean;
  label: string[];
  fontSize: number;
  values: (number | null)[];
}

const missingColor = '#969696';

export function regulationColor(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return missingColor;
  const m = stops.length - 1;
  const t = Math.max(0, Math.min(m, (value + 1) * m / 2));
  const i = Math.min(m - 1, Math.floor(t));
  const u = t - i;
  const channels = stops[i]!.map((b, channel) => {
    const c = stops[i + 1]![channel]!;
    const a = i > 0 ? stops[i - 1]![channel]! : 2 * b - c;
    const d = i + 2 <= m ? stops[i + 2]![channel]! : 2 * c - b;
    const weighted = (1 - u) ** 3 * a + (4 - 6 * u ** 2 + 3 * u ** 3) * b +
      (1 + 3 * u + 3 * u ** 2 - 3 * u ** 3) * c + u ** 3 * d;
    return Math.round(weighted / 6).toString(16).padStart(2, '0');
  });
  return `#${channels.join('')}`;
}

export function measurementLayout(sectors: readonly OmicSector[], gap: number) {
  const angle = 360 / sectors.length;
  return sectors.map((sector, index) => {
    const start = -90 + index * angle + gap;
    const end = -90 + (index + 1) * angle - gap;
    const fraction = sector.total > 0 ? Math.max(0, Math.min(1, sector.measured / sector.total)) : 0;
    return { ...sector, start, end, fraction, coverageEnd: start + fraction * (end - start),
      values: sector.values.filter(Number.isFinite).sort((a, b) => a - b) };
  });
}
