type Lane = { x: number; y: number; height: number; rx: number; ry: number; right?: boolean };

export type DifflineData = {
  variant: 'rectangular' | 'trapezoid' | 'condensed';
  sourceLength: number;
  targetLength: number;
  shared: boolean;
  strokeWidth: number;
  frame: [number, number];
  source: Lane;
  target: Lane;
  block?: Lane | null;
  center: number;
  alignment: 'left' | 'center' | 'right';
};

type Mark = Lane & { length: number; fill: string; points?: number[][]; diagonal?: boolean };

export function difflineMarks(data: DifflineData): Mark[] {
  const original = Math.max(0, Number(data.sourceLength) || 0);
  const result = Math.max(0, Number(data.targetLength) || 0);
  const bar = (lane: Lane, length: number, fill: string) =>
    ({ ...lane, x: lane.right ? lane.x - length : lane.x, length, fill });
  if (data.shared) {
    const base = data.block ?? { ...data.source, height: data.target.y + data.target.height - data.source.y };
    return [bar(base, original, '#a5a5a5')];
  }
  if (data.variant === 'trapezoid') {
    const top = data.source.y;
    const bottom = data.target.y + data.target.height;
    const x = data.center;
    const shift = data.alignment === 'right' ? 1 : data.alignment === 'center' ? .5 : 0;
    const a = x - original * shift;
    const b = x - result * shift;
    const points = [[a, top], [a + original, top], [b + result, bottom], [b, bottom]];
    const low = Math.min(a, b);
    return [{ x: low, y: top, height: bottom - top, length: Math.max(a + original, b + result) - low,
      fill: '#d8d8d8', rx: 0, ry: 0, points, diagonal: original === result && original > 0 }];
  }
  return [
    ...(original > 0 ? [bar(data.source, original, '#f2f2f2')] : []),
    ...(result > 0 ? [bar(data.target, result, '#d1d1d1')] : []),
  ];
}
