import { tensorCamera } from '../_shared/general-tensor-3d.ts';
import { projectSurface, surface, type Vec3 } from '../_shared/tensor.ts';

type Triple = [number, number, number];

export interface StressSolidLayer {
  wall: 'outer' | 'inner';
  center: [number, number];
  axes: Triple;
  view: Triple;
  color: string;
  endColor: string;
  opacity: number;
}

export interface StressSolidData {
  frame: [number, number];
  layers: StressSolidLayer[];
}

const light: Vec3 = [-.16, .13, .978];

// Interpolate where a tessellated face crosses the end-color boundary.
function clipFace(face: Vec3[], axis: 0 | 1, boundary: number, sign: number): Vec3[] {
  const points: Vec3[] = [];
  for (const [index, current] of face.entries()) {
    const previous = face[(index + face.length - 1) % face.length];
    const d0 = (previous[axis] - boundary) * sign;
    const d1 = (current[axis] - boundary) * sign;
    if ((d0 < 0) !== (d1 < 0)) {
      const t = d0 / (d0 - d1);
      points.push([
        previous[0] + t * (current[0] - previous[0]),
        previous[1] + t * (current[1] - previous[1]),
        previous[2] + t * (current[2] - previous[2]),
      ]);
    }
    if (d1 >= 0) points.push(current);
  }
  return points;
}

export function stressSolidGeometry(layer: StressSolidLayer) {
  const [major, middle, minor] = layer.axes.map(v => Math.max(.1, v)).sort((a, b) => b - a);
  const sum = major + middle + minor;
  const linear = (major - middle) / sum;
  const planar = 2 * (middle - minor) / sum;
  const alpha = Math.max(.01, (1 - Math.min(linear, planar)) ** 3);
  const beta = Math.max(.01, (1 - Math.max(linear, planar)) ** 3);
  const pole = linear >= planar ? 'x' : 'z';
  const majorAxis = pole === 'x' ? 0 : 1;
  const camera = tensorCamera(...layer.view);
  const project = (vertex: Vec3) => {
    const [x, y, z] = pole === 'x' ? vertex : [vertex[1], vertex[2], vertex[0]];
    // projectSurface renders one coordinate unit as 44 SVG units.
    return camera([x * major / 44, y * middle / 44, z * minor / 44]);
  };
  const main: Vec3[][] = [];
  const ends: Vec3[][] = [];
  const capStart = .73;
  for (const face of surface(alpha, beta)) {
    const body = clipFace(clipFace(face, majorAxis, -capStart, 1), majorAxis, capStart, -1);
    const low = clipFace(face, majorAxis, -capStart, -1);
    const high = clipFace(face, majorAxis, capStart, 1);
    if (body.length > 2) main.push(body);
    if (low.length > 2) ends.push(low);
    if (high.length > 2) ends.push(high);
  }
  const faces = [
    ...projectSurface(main, project, light).map(face => ({ ...face, cap: false })),
    ...projectSurface(ends, project, light).map(face => ({ ...face, cap: true })),
  ].sort((a, b) => a.depth - b.depth);
  return { alpha, beta, faces };
}

export function stressSolidViewport(frame: StressSolidData['frame'],
  layers: readonly { layer: StressSolidLayer; faces: ReturnType<typeof stressSolidGeometry>['faces'] }[]) {
  let left = 0, top = 0, right = frame[0], bottom = frame[1];
  // Round joins extend by half of the fixed .85px stroke. Include one extra pixel for antialiasing.
  const margin = 1.425;
  for (const {layer, faces} of layers) {
    for (const face of faces) {
      for (const pair of face.points.split(' ')) {
        const [x, y] = pair.split(',').map(Number);
        const px = layer.center[0] + x, py = layer.center[1] + y;
        left = Math.min(left, Math.floor(px - margin));
        top = Math.min(top, Math.floor(py - margin));
        right = Math.max(right, Math.ceil(px + margin));
        bottom = Math.max(bottom, Math.ceil(py + margin));
      }
    }
  }
  return [left, top, right - left, bottom - top] as const;
}

export function stressSolidPaint(color: string, shade: number) {
  const lightness = .26 + .74 * (shade - 49) / 144;
  const channels = [1, 3, 5].map(index => Math.round(parseInt(color.slice(index, index + 2), 16) * lightness));
  return `rgb(${channels.join(' ')})`;
}
