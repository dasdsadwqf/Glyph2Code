import {interpolate, quantize} from '../_shared/publication-jpeg-sampling.ts';

type Point = readonly [number, number];
type Bounds = readonly [number, number, number, number];
type Segment = readonly [Point, Point, Point, Point];
type Triangle = readonly [Point, Point, Point];

export type TrajectoryChoiceCurvePrintProfile = {
  profileKind: 'curved-gaussian-jpeg';
  sourceKey: string;
  frame: Point;
  nativeSize: Point;
  publishedImageBounds: Bounds;
  shaftSegments: readonly Segment[];
  shaftRadius: number;
  shaftSoftness: number;
  headVertices: Triangle;
  headSoftness: number;
  borderCenters: Bounds;
  borderRegistration: readonly [number, number, number, number, number];
  /** Uncovered area of one native-pixel corner of the printed lower frame. */
  lowerCornerBevel?: number;
  /** Raster sampling with a separately truncated mixture for each source row. */
  sampleMode?: 'row-truncated-bilinear';
  authorQuantization: readonly number[];
  publicationQuantization: readonly number[];
  sourceAssetSHA256: string;
};

function direction(from: Point, to: Point): Point {
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const length = Math.hypot(dx, dy);
  if (!length) throw new RangeError('Curve endpoint direction cannot be zero');
  return [dx / length, dy / length];
}

function validate(profile: TrajectoryChoiceCurvePrintProfile) {
  const {authorQuantization, publicationQuantization, shaftSegments, headVertices,
    shaftRadius, shaftSoftness, headSoftness, frame, nativeSize, publishedImageBounds,
    borderCenters, borderRegistration, lowerCornerBevel} = profile;
  const [boundLeft, boundTop, boundRight, boundBottom] = publishedImageBounds;
  const [left, top, right, bottom] = borderCenters;
  const [, , verticalWidth, horizontalWidth, ink] = borderRegistration;
  if (profile.profileKind !== 'curved-gaussian-jpeg' || !profile.sourceKey ||
      ![...frame, ...nativeSize].every(value => Number.isInteger(value) && value > 0 && value <= 1024) ||
      shaftSegments.length < 1 || shaftSegments.length > 32 ||
      !shaftSegments.every((segment, index) => segment.length === 4 && segment.every(p => p.length === 2 && p.every(Number.isFinite)) &&
        (index === 0 || segment[0].every((value, axis) => value === shaftSegments[index - 1]![3][axis]))) ||
      headVertices.length !== 3 || !headVertices.every(p => p.length === 2 && p.every(Number.isFinite)) ||
      ![shaftRadius, shaftSoftness, headSoftness, verticalWidth, horizontalWidth].every(value => Number.isFinite(value) && value > 0) ||
      ![...publishedImageBounds, ...borderCenters, ...borderRegistration].every(Number.isFinite) ||
      boundRight <= boundLeft || boundBottom <= boundTop || right - left < verticalWidth || bottom - top < horizontalWidth ||
      (lowerCornerBevel !== undefined && (!Number.isFinite(lowerCornerBevel) ||
        lowerCornerBevel < 0 || lowerCornerBevel > 1 || !borderCenters.every(Number.isInteger))) ||
      (profile.sampleMode !== undefined && profile.sampleMode !== 'row-truncated-bilinear') ||
      ink < 0 || ink > 255 || ![authorQuantization, publicationQuantization].every(levels =>
        levels.length === 64 && levels.every(value => Number.isInteger(value) && value >= 1 && value <= 255))) {
    throw new RangeError('Invalid curve trajectory settings');
  }
}

function normalCdf(distance: number) {
  const z = Math.abs(distance);
  const t = 1 / (1 + .2316419 * z);
  const tail = Math.exp(-.5 * z * z) / Math.sqrt(2 * Math.PI) * t *
    (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return distance >= 0 ? 1 - tail : tail;
}

function bezierPoints(segments: readonly Segment[]) {
  return segments.flatMap(([a, b, c, d], index) => Array.from({length: index === 0 ? 33 : 32}, (_, step) => {
    const t = (step + Number(index !== 0)) / 32;
    const s = 1 - t;
    const x = (axis: 0 | 1) => s ** 3 * a[axis] + 3 * s ** 2 * t * b[axis] + 3 * s * t ** 2 * c[axis] + t ** 3 * d[axis];
    return [x(0), x(1)] as const;
  }));
}

function headPainter(vertices: Triangle, softness: number) {
  const [a, b, c] = vertices;
  const side = Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  if (!side) throw new RangeError('The three trajectory arrow vertices must form a triangle');
  const edges = vertices.map((from, index) => {
    const [dx, dy] = direction(from, vertices[(index + 1) % 3]!);
    return {from, x: -side * dy / softness, y: side * dx / softness};
  });
  return (x: number, y: number) => edges.reduce((ink, edge) =>
    ink * normalCdf(edge.x * (x - edge.from[0]) + edge.y * (y - edge.from[1])), 1);
}

function borderPainter([left, top, right, bottom]: Bounds,
  [dx, dy, verticalWidth, horizontalWidth, gray]: TrajectoryChoiceCurvePrintProfile['borderRegistration']) {
  const minX = left + .5 + dx - verticalWidth / 2, minY = top + .5 + dy - horizontalWidth / 2;
  const maxX = right + .5 + dx + verticalWidth / 2, maxY = bottom + .5 + dy + horizontalWidth / 2;
  const overlap = (x: number, a: number, b: number) => Math.max(0, Math.min(x + 1, b) - Math.max(x, a));
  return (x: number, y: number) => 255 - (255 - gray) * (overlap(x, minX, maxX) * overlap(y, minY, maxY) -
    overlap(x, minX + verticalWidth, maxX - verticalWidth) * overlap(y, minY + horizontalWidth, maxY - horizontalWidth));
}

function printBorder(profile: TrajectoryChoiceCurvePrintProfile) {
  const {borderCenters, borderRegistration, lowerCornerBevel} = profile;
  const frame = borderPainter(borderCenters, borderRegistration);
  if (lowerCornerBevel === undefined) return frame;
  const [left, , right, bottom] = borderCenters;
  const blockSize = 8;
  const block = (coordinate: number) => Math.floor(coordinate / blockSize);
  const [leftBlock, rightBlock, bottomBlock] = [block(left), block(right), block(bottom)];
  const cornerGray = Math.round(255 * lowerCornerBevel);
  return (x: number, y: number) => {
    if (block(y) < bottomBlock || (block(x) !== leftBlock && block(x) !== rightBlock)) return frame(x, y);
    if (x < left || x > right || y > bottom) return 255;
    const onSide = x === left || x === right;
    if (y === bottom && onSide) return cornerGray;
    return onSide || y === bottom ? 0 : 255;
  };
}

function interpolateTruncatedRows(gray: Float64Array, width: number, height: number, x: number, y: number) {
  const row = Math.floor(y);
  const fraction = y - row;
  const first = Math.floor(interpolate(gray, width, height, x, row));
  const second = Math.floor(interpolate(gray, width, height, x, row + 1));
  return first * (1 - fraction) + second * fraction;
}

export function renderTrajectoryChoiceCurvePrint(profile: TrajectoryChoiceCurvePrintProfile, showHead = true) {
  validate(profile);
  const {frame: [width, height], nativeSize: [nativeWidth, nativeHeight], publishedImageBounds: [left, top, right, bottom],
    shaftSegments, shaftRadius, shaftSoftness, headVertices, headSoftness,
    authorQuantization, publicationQuantization} = profile;
  const path = bezierPoints(shaftSegments);
  const first = shaftSegments[0]!, last = shaftSegments.at(-1)!;
  const firstDirection = direction(first[0], first[1]);
  const lastDirection = direction(last[2], last[3]);
  const headInk = headPainter(headVertices, headSoftness);
  const borderGray = printBorder(profile);
  const planeWidth = 8 * Math.ceil(nativeWidth / 8), planeHeight = 8 * Math.ceil(nativeHeight / 8);
  const gray = new Float64Array(planeWidth * planeHeight);
  for (let row = 0; row < planeHeight; row++) {
    const sourceRow = Math.min(nativeHeight - 1, row), y = sourceRow + .5;
    for (let col = 0; col < planeWidth; col++) {
      const sourceCol = Math.min(nativeWidth - 1, col), x = sourceCol + .5;
      let squaredDistance = Infinity;
      for (const [px, py] of path) squaredDistance = Math.min(squaredDistance, (x - px) ** 2 + (y - py) ** 2);
      const start = (x - first[0][0]) * firstDirection[0] + (y - first[0][1]) * firstDirection[1];
      const end = (last[3][0] - x) * lastDirection[0] + (last[3][1] - y) * lastDirection[1];
      const shaftInk = normalCdf((shaftRadius - Math.sqrt(squaredDistance)) / shaftSoftness) *
        normalCdf(start / shaftSoftness) * normalCdf(end / shaftSoftness);
      const arrow = 255 * (1 - Math.max(shaftInk, showHead ? headInk(x, y) : 0));
      gray[row * planeWidth + col] = Math.round(Math.min(arrow, borderGray(sourceCol, sourceRow)));
    }
  }
  quantize(gray, planeWidth, planeHeight, [...authorQuantization]);
  // The publication encoder sees a decoded native image, and repeats the native edge in partial blocks.
  for (let row = 0; row < planeHeight; row++) {
    for (let col = 0; col < planeWidth; col++) {
      gray[row * planeWidth + col] = gray[Math.min(nativeHeight - 1, row) * planeWidth + Math.min(nativeWidth - 1, col)]!;
    }
  }
  quantize(gray, planeWidth, planeHeight, [...publicationQuantization]);
  const sample = profile.sampleMode === 'row-truncated-bilinear' ? interpolateTruncatedRows : interpolate;
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    const sy = Math.min(nativeHeight - 1, Math.floor(((y + .5 - top) * nativeHeight / (bottom - top) - .5) * 256) / 256);
    for (let x = 0; x < width; x++) {
      const sx = Math.min(nativeWidth - 1, Math.floor(((x + .5 - left) * nativeWidth / (right - left) - .5) * 256) / 256);
      const inside = left <= x + .5 && x + .5 < right && top <= y + .5 && y + .5 < bottom;
      const value = inside ? Math.floor(sample(gray, planeWidth, planeHeight, sx, sy)) : 255;
      const pixel = (y * width + x) * 4;
      pixels[pixel] = pixels[pixel + 1] = pixels[pixel + 2] = value;
      pixels[pixel + 3] = 255;
    }
  }
  return {width, height, rgba: pixels};
}
