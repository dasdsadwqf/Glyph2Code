type Point = [number, number];
type Bounds = [number, number, number, number];
type Stop = { offset: number; color: string; opacity: number };
type Transition = { id: string; bounds: Bounds; axis: 'x' | 'y'; stops: Stop[] };

export interface DiconFig2PlateInput {
  caseKey: string;
  frame: Point;
  reference: Bounds;
  identity: { bbox: Bounds; asset: string; version: string | number };
  bounds: Bounds;
  cuts: [number, number, number, number, number];
  avatar: Bounds;
  colors: string[];
  transitions: Transition[];
}


const features = ['cancer', 'hiv', 'kidney-disorder', 'diabetes', 'cold', 'heart-disease'];
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const color = (v: string) => /^#[\da-f]{6}$/i.test(v);
const bounds = (value: Bounds, frame: Point) => value.length === 4 && value.every(finite)
  && value[0] >= 0 && value[1] >= 0 && value[2] > value[0] && value[3] > value[1]
  && value[2] <= frame[0] && value[3] <= frame[1];
const size = ([x, y, right, bottom]: Bounds) => ({ x, y, width: right - x, height: bottom - y });

export function diconFig2PlateGeometry(data: DiconFig2PlateInput) {
  if (data.frame.length !== 2 || data.frame.some(v => !finite(v) || v <= 0) || !bounds(data.bounds, data.frame)) {
    throw new Error('Invalid printed frame dimensions');
  }
  const [left, top, right, bottom] = data.bounds;
  const [middleY, upperX, smallY, lowerLeft, lowerRight] = data.cuts;
  if (![middleY, upperX, smallY, lowerLeft, lowerRight].every(finite)
    || !(top < smallY && smallY < middleY && middleY < bottom
      && left < upperX && upperX < right && left < lowerLeft && lowerLeft < lowerRight && lowerRight < right)) {
    throw new Error('Invalid tangent order for six display regions');
  }
  if (data.colors.length !== features.length || data.colors.some(c => !color(c))) {
    throw new Error('All six regions require valid feature colors');
  }
  if (data.avatar.length !== 4 || data.avatar.some(v => !finite(v) || v <= 0)
    || data.avatar[0] + data.avatar[2] > data.frame[0] || data.avatar[1] + data.avatar[3] > data.frame[1]) {
    throw new Error('Invalid original frame for printed figure decoration');
  }
  const ids = new Set(data.transitions.map(t => t.id));
  if (ids.size !== data.transitions.length || data.transitions.some(t => !/^[\da-zA-Z_-]+$/.test(t.id)
    || !bounds(t.bounds, data.frame) || (t.axis !== 'x' && t.axis !== 'y') || t.stops.length < 2
    || t.stops.some((s, i) => !finite(s.offset) || s.offset < 0 || s.offset > 1
      || (i > 0 && s.offset <= t.stops[i - 1]!.offset)
      || !color(s.color) || !finite(s.opacity) || s.opacity < 0 || s.opacity > 1))) {
    throw new Error('Invalid printed transition parameters');
  }

  const cells: Bounds[] = [
    [left, top, upperX, middleY], [upperX, top, right, smallY], [upperX, smallY, right, middleY],
    [left, middleY, lowerLeft, bottom], [lowerLeft, middleY, lowerRight, bottom], [lowerRight, middleY, right, bottom],
  ];
  return {
    frame: data.frame,
    avatar: { x: data.avatar[0], y: data.avatar[1], width: data.avatar[2], height: data.avatar[3] },
    cells: cells.map((box, i) => ({ ...size(box), feature: features[i]!, fill: data.colors[i]! })),
    transitions: data.transitions.map(t => ({ ...t, ...size(t.bounds) })),
  };
}
