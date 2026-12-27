export type MatrixwaveData = {
  variant: 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h';
  center: [number, number];
  frame: [number, number];
  unit: number;
  lineHeight: number;
  gap: number;
  strokeWidth: number;
  first: number;
  second: number;
  average: number;
  difference: number;
  innerOffset?: [number, number] | null;
};

const purple = '#8074ad';
const orange = '#df8326';
const border = '#030505';

function bounded(value: number) {
  return Math.max(0, Math.min(1, Number(value) || 0));
}

export function differenceColor(value: number) {
  const n = bounded(Math.abs(Number(value) || 0));
  const peak = Number(value) >= 0 ? [213, 209, 227] : [247, 195, 151];
  return `rgb(${[249, 250, 250].map((c, i) => Math.round(c + (peak[i] - c) * n)).join(' ')})`;
}

function darknessColor(value: number) {
  const g = Math.round(255 * (1 - bounded(value)));
  return `rgb(${g} ${g} ${g})`;
}

type Part = { x: number; y: number; width: number; height: number; fill: string; stroke: string; points?: string };

export function matrixwaveParts(data: MatrixwaveData): Part[] {
  const [x, y] = data.center;
  const { unit, lineHeight: h } = data;
  const w1 = unit * bounded(data.first);
  const w2 = unit * bounded(data.second);
  const mean = unit * bounded(data.average);
  const color = differenceColor(data.difference);
  const rect = (x: number, y: number, width: number, height: number, fill: string, stroke = border): Part =>
    ({ x, y, width, height, fill, stroke });
  const centered = (width: number, height: number, fill: string, stroke = border) =>
    rect(x - width / 2, y - height / 2, width, height, fill, stroke);

  switch (data.variant) {
    case 'a':
      return [rect(x + data.gap - w1, y - h / 2, w1, h, purple), rect(x, y - h / 2, w2, h, orange)];
    case 'b':
      return [rect(x - w1 / 2, y, w1, h, purple), rect(x - w2 / 2, y + h + data.gap, w2, h, orange)];
    case 'c':
      return [centered(mean, h, color)];
    case 'd':
      return [centered(unit, unit, darknessColor(data.first)),
        centered(unit / 2, unit / 2, darknessColor(data.second), 'none')];
    case 'e': {
      const a = x - unit / 2;
      const b = y - unit / 2;
      const top = centered(unit, unit, darknessColor(data.first), 'none');
      const bottom = centered(unit, unit, darknessColor(data.second), 'none');
      return [{ ...top, points: `${a},${b} ${a+unit},${b} ${a},${b+unit}` },
        { ...bottom, points: `${a+unit},${b} ${a},${b+unit} ${a+unit},${b+unit}` },
        centered(unit, unit, 'none')];
    }
    case 'f':
      return [centered(mean, mean, color)];
    case 'g':
      return [centered(unit, unit, darknessColor(data.average)), centered(unit / 2, unit / 2, color, 'none')];
    case 'h': {
      const [dx, dy] = data.innerOffset ?? [0, 0];
      return [centered(unit, unit, color), rect(x + dx - mean / 2, y + dy - mean / 2, mean, mean, border, 'none')];
    }
  }
}
