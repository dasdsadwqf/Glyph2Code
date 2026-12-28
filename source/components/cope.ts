export type ValueRange = 'low' | 'middle' | 'high';

export interface CopeData {
  frame: [number, number];
  center: [number, number];
  stemStart: number;
  stemWidth: number;
  radiusScale: number;
  relativeRadius: number;
  darkness: number;
  ringFraction: number;
  ringWidth: number;
  lengthScale: number;
  barHeight: number;
  bars: { row: number; length: number; range: ValueRange | null }[];
}

const PALETTE: Record<ValueRange, string> = { low: '#8dadd0', middle: '#ffffd6', high: '#e57b76' };
const unit = (n: number) => Math.max(0, Math.min(1, n));

export function layoutCopeGlyph(data: CopeData) {
  const gray = Math.round(255 * (1 - unit(data.darkness)));
  return {
    radius: data.radiusScale * unit(data.relativeRadius),
    diskFill: `rgb(${gray} ${gray} ${gray})`,
    endAngle: -90 + 360 * unit(data.ringFraction),
    bars: data.bars.flatMap(bar => bar.range && bar.length > 0 ? [{
      x: data.center[0], y: bar.row - data.barHeight / 2,
      width: data.lengthScale * unit(bar.length), color: PALETTE[bar.range],
    }] : []),
  };
}
