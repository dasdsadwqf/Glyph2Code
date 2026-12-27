type Point = [number, number];
type Direction = 'outbound' | 'inbound';

interface ArrowGeometry {
  base: Point;
  angle: number;
  strength: number;
  halfWidthRatio: number;
}

export interface CausalCompassData {
  frame: Point;
  kind: 'strength' | 'frequency';
  ring: { center: Point; radius: number; strokeWidth: number; fill?: string };
  arrows: (ArrowGeometry & { direction: Direction; color?: string })[];
  arcs?: LagArc[];
}

interface LagArc {
  radius: number;
  startAngle: number;
  lagAngle: number;
  color: string;
  strokeWidth: number;
}
export interface CausalCellData {
  frame: Point;
  halves: { origin: Point; size: number; direction: Direction; active: boolean; strokeWidth: number }[];
}

export const causalColor = { outbound: '#cd4633', inbound: '#045384' };

export function causalArrow(arrow: ArrowGeometry): Point[] {
  const angle = arrow.angle * Math.PI / 180;
  const forward = [Math.cos(angle), Math.sin(angle)] as const;
  const width = Math.max(0, arrow.strength) * arrow.halfWidthRatio;
  const [x, y] = arrow.base;
  return [
    [x + forward[1] * width, y - forward[0] * width],
    [x + forward[0] * arrow.strength, y + forward[1] * arrow.strength],
    [x - forward[1] * width, y + forward[0] * width],
  ];
}

export function causalTriangle([x, y]: Point, size: number, direction: Direction): Point[] {
  const right = x + size;
  const bottom = y + size;
  return [[x, y], direction === 'outbound' ? [right, y] : [x, bottom], [right, bottom]];
}

export function lagArcPath([x, y]: Point, arc: LagArc): string {
  const polar = (degrees: number) => {
    const angle = degrees * Math.PI / 180;
    return `${x + arc.radius * Math.cos(angle)} ${y + arc.radius * Math.sin(angle)}`;
  };
  const sweep = Math.min(359.99, Math.max(0, arc.lagAngle));
  const large = sweep > 180 ? 1 : 0;
  return `M ${polar(arc.startAngle)} A ${arc.radius} ${arc.radius} 0 ${large} 1 ${polar(arc.startAngle + sweep)}`;
}
