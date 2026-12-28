export type Point = [number, number];
export type Rgb = [number, number, number];
export interface StarAxis { direction: Point; value: number }
interface Base {
  reference: [number, number, number, number];
  atlasSize: Point;
  panel: string;
  anchor: Point;
  scale: number;
  sourceMark: string;
}
export type OnTubeData = Base & (
  { mode: 'triangle'; width: number; height: number; color: string; outline: number }
  | { mode: 'star'; axes: StarAxis[]; style: 'example'|'wire'|'colored-axes'|'dark'|'split'|'blend';
      outline: number; guideWidth: number; fillOpacity: number }
  | { mode: 'sign'; value: number; shapeScale: Point; palette: Rgb[] }
);

const nonnegative = (value: number) => Number.isFinite(value) ? Math.max(0, value) : 0;
const signedUnit = (value: number) => Number.isFinite(value) ? Math.max(-1, Math.min(1, value)) : 0;

export function triangleVertices(width: number, height: number): Point[] {
  const h = nonnegative(height) / 2;
  return [[0, -h], [nonnegative(width), 0], [0, h]];
}

export function starVertex(axis: StarAxis): Point {
  const value = nonnegative(axis.value);
  return [value * axis.direction[0], value * axis.direction[1]];
}

function boxDistance(x: number, y: number, halfWidth: number, halfHeight: number) {
  const dx = Math.abs(x) - halfWidth;
  const dy = Math.abs(y) - halfHeight;
  return Math.hypot(Math.max(0, dx), Math.max(0, dy)) + Math.min(0, Math.max(dx, dy));
}

function signDistance(x: number, y: number, alpha: number) {
  const circle = Math.hypot(x,y) - .52;
  const horizontal = boxDistance(x,y,1,.20);
  const vertical = boxDistance(x,y,.20,1);
  const endpoint = alpha < 0 ? horizontal : Math.min(horizontal, vertical);
  return (1 - Math.abs(alpha)) * circle + Math.abs(alpha) * endpoint;
}

export function signBoundary(value: number): Point[] {
  const alpha = signedUnit(value);
  return Array.from({ length: 128 }, (_, i) => {
    const theta = i * Math.PI / 64;
    const x = Math.cos(theta);
    const y = Math.sin(theta);
    let inside = 0;
    let outside = 1.5;
    for (let step = 0; step < 18; step++) {
      const mid = (inside + outside) * .5;
      if (signDistance(mid * x, mid * y, alpha) <= 0) inside = mid;
      else outside = mid;
    }
    return [inside*x, inside*y];
  });
}

export function signColor(value: number, palette: Rgb[]): string {
  const t = (signedUnit(value) + 1) * 3;
  const index = Math.min(5, Math.floor(t));
  const rgb = palette[index].map((c, ch) => Math.round(c + (t - index) * (palette[index+1][ch] - c)));
  return `rgb(${rgb.join(' ')})`;
}
