export type Point = [number, number];
export type McdaData =
  | { mode: 'attention-color'; values: number[]; colors: string[]; directions: number[]; solidRing: boolean }
  | { mode: 'attention-arc'; values: number[]; arc: number; dotArc: number; marker: number; field: string }
  | { mode: 'bars' | 'grouped-bars'; values: number[] }
  | { mode: 'spokes'; values: number[] }
  | { mode: 'matrix'; cells: boolean[] }
  | { mode: 'mixed'; values: number[]; trend: Point[]; filled: number[]; circle: number[] };

const fraction = (value: number) => Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;

export function arcPoint(angle: number, radius: number): Point {
  const radians = (angle - 90) * Math.PI / 180;
  return [radius * Math.cos(radians), radius * Math.sin(radians)];
}

export function signalArc(radius: number, angle: number) {
  const sweep = Math.max(0, Math.min(360, angle || 0));
  if (!sweep) return '';
  const start = `M0 ${-radius}`;
  const arc = ` A${radius} ${radius} 0`;
  if (sweep === 360) return `${start}${arc} 1 1 0 ${radius}${arc} 1 1 0 ${-radius}`;
  return `${start}${arc} ${sweep > 180 ? 1 : 0} 1 ${arcPoint(sweep, radius).join(' ')}`;
}

export const barWidth = (width: number, value: number) => width * fraction(value);

export const markedCells = (cells: readonly boolean[]): Point[] => cells.flatMap((value, i) =>
  value ? [[i % 6, Math.floor(i / 6)] as Point] : []);

export function trendPoints(values: Point[], width: number, height: number) {
  return values.map(([position, value]) => `${width * fraction(position)},${height * (1 - fraction(value))}`).join(' ');
}
