export interface StressKiteData {
  frame: [number, number];
  center: [number, number];
  major: number;
  minor: number;
  zoom: number;
  bearing: number;
}

export interface WallKiteAxes {
  center: readonly [number, number];
  lengths: readonly [number, number];
  angles: readonly [number, number];
}

export interface StressWallData {
  frame: [number, number];
  inner: { center: [number, number]; lengths: [number, number]; angles: [number, number] };
  outer: StressWallData['inner'];
}

type Point = [number, number];

function symmetricPath(quarter: Point[]): string {
  const upper = [
    ...quarter.slice(1).reverse().map(([x, y]) => [-x, y]),
    ...quarter,
  ];
  const lower = upper.slice().reverse().map(([x, y]) => [x, -y]);
  return 'M' + [...upper, ...lower].map(([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`).join(' L') + ' Z';
}

export function kiteGeometry(data: StressKiteData) {
  const major = Math.max(0, data.major);
  const minor = Math.max(0, data.minor);
  const zoom = Math.max(0, Math.min(1, data.zoom));
  const shaftHalfLength = (1 - zoom) * major / 1.8;
  const shaftHalfHeight = minor * .36;
  const gamma = .6;
  const fullCurve = Array.from({ length: 49 }, (_, index): Point => {
    const position = index / 48;
    return [
      shaftHalfLength + (major - shaftHalfLength) * position,
      -minor * (1 - position ** gamma) ** (1 / gamma),
    ];
  });
  const outline = symmetricPath(shaftHalfLength > 0
    ? [[0, -shaftHalfHeight], [shaftHalfLength, -shaftHalfHeight], ...fullCurve]
    : fullCurve);

  const bodyEnd = Math.min(major, Math.max(shaftHalfLength, major / 3));
  const fillQuarter: Point[] = shaftHalfLength === bodyEnd
    ? [[0, -shaftHalfHeight * .9], [bodyEnd, -shaftHalfHeight * .9]]
    : [
        ...(shaftHalfLength > 0 ? [[0, -shaftHalfHeight * .9], [shaftHalfLength, -shaftHalfHeight * .9]] as Point[] : []),
        ...fullCurve.filter(([x]) => x < bodyEnd).map(([x, y]): Point => [x, y * .88]),
        [bodyEnd, -minor * .88 * (1 - ((bodyEnd - shaftHalfLength) / (major - shaftHalfLength)) ** gamma) ** (1 / gamma)],
      ];
  return {
    outline,
    fill: symmetricPath(fillQuarter),
    shaftHalfLength,
    transform: `translate(${data.center.join(' ')}) rotate(${data.bearing})`,
    matrix: kiteMatrix(data),
  };
}

function kiteMatrix(data: StressKiteData) {
  const angle = data.bearing * Math.PI / 180;
  const c = Math.cos(angle), s = Math.sin(angle);
  return [c,s,-s,c,...data.center];
}

const wallGamma = .6;

function wallPath(threshold: number): string {
  const radius = threshold ** (1 / wallGamma);
  return symmetricPath(Array.from({ length: 49 }, (_, index): Point => {
    const x = index / 48;
    return [radius * x, -radius * (1 - x ** wallGamma) ** (1 / wallGamma)];
  }));
}

const wallOutline = wallPath(1);
const wallFill = wallPath(.9);

export function wallKiteGeometry(axes: WallKiteAxes) {
  const matrix = axes.angles.flatMap((degrees, index) => {
    const angle = degrees * Math.PI / 180;
    const length = Math.max(0, axes.lengths[index]);
    return [length * Math.cos(angle), length * Math.sin(angle)];
  }).concat(axes.center);
  return { matrix, outline: wallOutline, fill: wallFill };
}

type StressPaths = { matrix: readonly number[]; outline: string; fill: string };

export function stressKiteViewport(frame: Point, shapes: readonly StressPaths[]) {
  let left = 0, top = 0, right = frame[0], bottom = frame[1];
  for (const {matrix:[a,b,c,d,x,y], outline, fill} of shapes) {
    for (const path of [outline,fill]) for (const pair of path.slice(1,-2).split(' L')) {
      const [u,v] = pair.split(',').map(Number);
      const tx = a * u + c * v + x;
      const ty = b * u + d * v + y;
      left = Math.min(left, Math.floor(tx - 1));
      top = Math.min(top, Math.floor(ty - 1));
      right = Math.max(right, Math.ceil(tx + 1));
      bottom = Math.max(bottom, Math.ceil(ty + 1));
    }
  }
  return [left,top,right-left,bottom-top];
}
