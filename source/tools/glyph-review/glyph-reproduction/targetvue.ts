export interface TargetVueZData {
  frame: [number, number];
  center: [number, number];
  baseRadius: number;
  radialOffsets: number[];
  importanceRadius: number;
  anomalyTone: number;
  centerOutline: number;
  variant?: 'star-demo' | 'z-demo' | 'reversed-color';
}

const unit = (n: number) => Math.max(0, Math.min(1, n));
const coordinate = (n: number) => Math.round(n * 1e5) / 1e5;

export function targetVueAnomalyFill(tone: number) {
  return `rgb(${[150, 3, 12].map(dark => Math.round(255 + (dark - 255) * unit(tone))).join(' ')})`;
}

export function zGlyphGeometry(data: Omit<TargetVueZData, 'frame'>) {
  const [cx, cy] = data.center;
  const vertices = data.radialOffsets.map((offset, index) => {
    const angle = 2 * Math.PI * index / data.radialOffsets.length;
    const radius = data.baseRadius * Math.max(0, 1 + offset);
    return [coordinate(cx + radius * Math.cos(angle)), coordinate(cy + radius * Math.sin(angle))];
  });
  const centerFill = targetVueAnomalyFill(data.anomalyTone);
  return { vertices, centerFill, centerRadius: data.baseRadius * Math.max(0, data.importanceRadius) };
}
