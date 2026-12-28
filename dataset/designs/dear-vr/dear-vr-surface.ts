import { recolorSpiral, type RibbonMaterial, type SpiralMood } from '../_shared/dear-spiral-surface';

type Point = readonly [number, number, number];
type Triangle = readonly number[];
type Sweep = {
  rings: number;
  verticesPerRing: number;
  knotIndices: number[];
  knotValues: number[][];
  knotSlopes: number[][];
  crossSection: [number, number][];
  capCenters: Point[];
  stripTemplates: Triangle[][];
  stripCodes: number[];
};
export type VrAppearance = {
  frame: [number, number];
  camera: [number, number, number, number, number, number, number, number];
  sweep: Sweep;
  material: RibbonMaterial;
};

function authoredMesh(sweep: Sweep) {
  const { rings, verticesPerRing: sides, knotIndices, knotValues, knotSlopes } = sweep;
  const vertices: Point[] = [];
  const triangles: Triangle[] = [];
  let segment = 0;
  for (let ring = 0; ring < rings; ring++) {
    if (ring > knotIndices[segment + 1]) segment++;
    const step = knotIndices[segment + 1] - knotIndices[segment];
    const t = (ring - knotIndices[segment]) / step;
    const t2 = t * t;
    const t3 = t2 * t;
    const [cx, cy, cz, height, radialX, radialY] = knotValues[segment].map((value, axis) =>
      (2 * t3 - 3 * t2 + 1) * value +
      (t3 - 2 * t2 + t) * step * knotSlopes[segment][axis] +
      (-2 * t3 + 3 * t2) * knotValues[segment + 1][axis] +
      (t3 - t2) * step * knotSlopes[segment + 1][axis]);
    for (const [r, z] of sweep.crossSection) {
      vertices.push([cx + r * radialX, cy + r * radialY, cz + z * height]);
    }
  }
  const firstCap = vertices.length;
  const lastCap = firstCap + 1;
  vertices.push(...sweep.capCenters);
  for (let side = 0; side < sides; side++) triangles.push([(side + 1) % sides, side, firstCap]);
  sweep.stripCodes.forEach((code, ring) => {
    for (const face of sweep.stripTemplates[code]) triangles.push(face.map(index => index + ring * sides));
  });
  const lastRing = (rings - 1) * sides;
  for (let side = 0; side < sides; side++) {
    triangles.push([lastRing + side, lastRing + (side + 1) % sides, lastCap]);
  }
  return { vertices, triangles };
}

function project(vertices: Point[], camera: VrAppearance['camera']) {
  const [pitch, yaw, roll, perspective, scaleX, scaleY, translateX, translateY] = camera;
  const angles = [pitch, yaw, -roll].map(degrees => degrees * Math.PI / 180);
  const [cp, cy, cr] = angles.map(Math.cos);
  const [sp, sy, sr] = angles.map(Math.sin);
  return vertices.map(([x, y, z]) => {
    const rotatedY = y * cp - z * sp;
    const pitchedZ = y * sp + z * cp;
    const yawedX = x * cy + pitchedZ * sy;
    const viewZ = -x * sy + pitchedZ * cy;
    const view: Point = [yawedX * cr - rotatedY * sr, yawedX * sr + rotatedY * cr, viewZ];
    const denominator = Math.max(.28, 1 + perspective * viewZ);
    return { view, denominator, x: view[0] / denominator * scaleX + translateX,
      y: view[1] / denominator * scaleY + translateY };
  });
}

function faceNormal(a: Point, b: Point, c: Point): Point {
  const [ux, uy, uz] = b.map((value, axis) => value - a[axis]);
  const [vx, vy, vz] = c.map((value, axis) => value - a[axis]);
  const nx = uy * vz - uz * vy;
  const ny = uz * vx - ux * vz;
  const nz = ux * vy - uy * vx;
  const length = Math.hypot(nx, ny, nz);
  return [nx / length, ny / length, nz / length];
}

function shade(material: RibbonMaterial, features: Float64Array, offset: number): Point {
  const rgb = [...material.intercept] as [number, number, number];
  for (let term = 0; term < material.powers.length; term++) {
    let product = 1;
    const powers = material.powers[term];
    for (let axis = 0; axis < powers.length; axis++) {
      if (powers[axis]) product *= features[offset + axis] ** powers[axis];
    }
    for (let channel = 0; channel < 3; channel++) rgb[channel] += product * material.coefficients[channel][term];
  }
  return [Math.max(0, Math.min(255, Math.round(rgb[0]))),
    Math.max(0, Math.min(255, Math.round(rgb[1]))), Math.max(0, Math.min(255, Math.round(rgb[2])))];
}

export function paintPublishedVr(context: CanvasRenderingContext2D, appearance: VrAppearance, mood: SpiralMood) {
  if (!['negative', 'neutral', 'positive'].includes(mood)) throw new RangeError('Unknown Dear Pictograph mood');
  const [width, height] = appearance.frame;
  const { vertices, triangles } = authoredMesh(appearance.sweep);
  const projected = project(vertices, appearance.camera);
  const depths = new Float64Array(width * height).fill(Infinity);
  const features = new Float64Array(width * height * 6);
  for (const [ia, ib, ic] of triangles) {
    const [a, b, c] = [projected[ia], projected[ib], projected[ic]];
    const abx = b.x - a.x;
    const aby = b.y - a.y;
    const acx = c.x - a.x;
    const acy = c.y - a.y;
    const area = abx * acy - aby * acx;
    if (area < .005) continue;
    const left = Math.max(0, Math.floor(Math.min(a.x, b.x, c.x)));
    const right = Math.min(width, Math.ceil(Math.max(a.x, b.x, c.x)) + 1);
    const top = Math.max(0, Math.floor(Math.min(a.y, b.y, c.y)));
    const bottom = Math.min(height, Math.ceil(Math.max(a.y, b.y, c.y)) + 1);
    const normal = faceNormal(a.view, b.view, c.view);
    for (let y = top; y < bottom; y++) {
      for (let x = left; x < right; x++) {
        const dx = x + .5 - a.x;
        const dy = y + .5 - a.y;
        const wb = (dx * acy - dy * acx) / area;
        const wc = (abx * dy - aby * dx) / area;
        const wa = 1 - wb - wc;
        if (Math.min(wa, wb, wc) <= -.025) continue;
        const pa = wa / a.denominator;
        const pb = wb / b.denominator;
        const pc = wc / c.denominator;
        const total = pa + pb + pc;
        const z = (pa * a.view[2] + pb * b.view[2] + pc * c.view[2]) / total;
        const pixel = y * width + x;
        if (z >= depths[pixel]) continue;
        depths[pixel] = z;
        const offset = pixel * 6;
        features.set(normal, offset);
        features[offset + 3] = (pa * a.view[0] + pb * b.view[0] + pc * c.view[0]) / total;
        features[offset + 4] = (pa * a.view[1] + pb * b.view[1] + pc * c.view[1]) / total;
        features[offset + 5] = z;
      }
    }
  }
  const image = context.createImageData(width, height);
  for (let pixel = 0; pixel < depths.length; pixel++) {
    if (!Number.isFinite(depths[pixel])) continue;
    const rgb = recolorSpiral(shade(appearance.material, features, pixel * 6), mood);
    image.data.set(rgb, pixel * 4);
    image.data[pixel * 4 + 3] = 255;
  }
  context.putImageData(image, 0, 0);
}
