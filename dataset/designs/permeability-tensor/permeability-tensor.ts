import { tensorCamera } from '../_shared/general-tensor-3d.ts';
import type { Vec3 } from '../_shared/tensor.ts';

type Point = readonly [number, number];
type RGB = readonly [number, number, number];
type Palette = readonly [RGB, RGB, RGB];
type State = 'ready' | 'schematic' | 'unknown' | 'zero' | 'degenerate';

interface Presentation {
  center?: Point;
  /** Orthographic yaw, pitch and roll in degrees. */
  camera?: Vec3;
  /** Half-margin of the angular stripe interval, in radians. */
  epsilon?: number;
  colors?: Palette;
  baseColor?: RGB;
}

export type PermeabilityTensorInput = { frame: Point } & (
  | { inputKind: 'record'; record: { permeability: readonly [number | null, number | null, number | null] };
    options: Presentation & { magnitudeFullScale: number } }
  | { inputKind: 'schematic-estimate'; record: null;
    display: Presentation & { axisRadii: Vec3 } }
);

const unitAxes: [Vec3, Vec3, Vec3] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const stripeColors: Palette = [[216, 216, 245], [255, 204, 170], [175, 233, 175]];
const dot = (a: Vec3, b: Vec3) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const axes = [0, 1, 2] as const;
const isVector = (value: unknown, length: number): value is number[] =>
  Array.isArray(value) && value.length === length && value.every(Number.isFinite);
const isColor = (value: unknown) => isVector(value, 3) && value.every(v => v >= 0 && v <= 255);
const maxCanvasPixels = 1024 * 1024;

export function permeabilityTensorGeometry(data: PermeabilityTensorInput) {
  const { frame, inputKind } = data;
  if (!isVector(frame, 2) || !frame.every(v => Number.isSafeInteger(v) && v > 0) || frame[0]*frame[1] > maxCanvasPixels) {
    throw Error('Permeability canvas dimensions must be positive integers totaling at most 1,048,576 pixels.');
  }
  if (inputKind !== 'record' && inputKind !== 'schematic-estimate') throw Error('Invalid permeability input mode.');
  const [width, height] = frame;
  const style = inputKind === 'record' ? data.options : data.display;
  const { center = [width/2, height/2], camera = [30, 20, 15],
    epsilon = .3, colors = stripeColors,
    baseColor = inputKind === 'record' ? [236, 236, 236] : [253, 253, 253] } = style;
  if (!isVector(center, 2) || !isVector(camera, 3) || colors.length !== 3 ||
      !colors.every(isColor) || !isColor(baseColor)) throw Error('Invalid node center, camera or colors.');
  if (!Number.isFinite(epsilon) || epsilon < 0 || epsilon > Math.PI/6) throw Error('Color band margin ε must be between 0 and π/6.');
  const rotate = tensorCamera(camera[0] % 360, camera[1] % 360, camera[2] % 360);
  const basis: [Vec3, Vec3, Vec3] = [rotate(unitAxes[0]), rotate(unitAxes[1]), rotate(unitAxes[2])];
  const stripeThreshold = epsilon === Math.PI/6 ? 0 : Math.cos(Math.PI/3 + epsilon);
  let state: State;
  let magnitude: number | null = null;
  let axisProportions: Vec3 | null = null;
  let axisRadii: Vec3 | null = null;
  if (inputKind === 'schematic-estimate') {
    if (data.record !== null || !isVector(data.display.axisRadii, 3) ||
        !data.display.axisRadii.every(v => v > 0)) throw Error('Published view requires positive observed axis radii.');
    state = 'schematic';
    axisRadii = data.display.axisRadii;
  } else {
    const { permeability } = data.record;
    const { magnitudeFullScale } = data.options;
    if (!Array.isArray(permeability) || permeability.length !== 3 ||
        !permeability.every(v => v === null || (Number.isFinite(v) && v >= 0))) {
      throw Error('Permeability components must be finite and nonnegative or unknown.');
    }
    if (!Number.isFinite(magnitudeFullScale) || magnitudeFullScale <= 0) throw Error('Common permeability range must be positive.');
    if (permeability.some(v => v === null)) {
      state = 'unknown';
    } else {
      const [kx, ky, kz] = permeability as Vec3;
      magnitude = Math.hypot(kx, ky, kz);
      const largest = Math.max(kx, ky, kz);
      if (largest === 0) {
        state = 'zero';
      } else {
        const normalized: Vec3 = [kx/largest, ky/largest, kz/largest];
        const sum = normalized[0] + normalized[1] + normalized[2];
        axisProportions = [normalized[0]/sum, normalized[1]/sum, normalized[2]/sum];
        const scale = Math.min(width,height) * .9 * (magnitude / magnitudeFullScale);
        axisRadii = [axisProportions[0]*scale, axisProportions[1]*scale, axisProportions[2]*scale];
        if (!Number.isFinite(magnitude) || !axisRadii.every(Number.isFinite)) throw Error('Permeability outside the display range.');
        state = axisRadii.some(v => v === 0) ? 'degenerate' : 'ready';
      }
    }
  }
  return { inputKind, state, width, height, center, basis, magnitude, axisProportions, axisRadii, stripeThreshold,
    colors, baseColor };
}

export function permeabilityTensorPixels(data: PermeabilityTensorInput, fitViewport = false) {
  const g = permeabilityTensorGeometry(data);
  const { basis, center, axisRadii, stripeThreshold, colors, baseColor } = g;
  const sx = axisRadii ? Math.hypot(...axes.map(i => basis[i][0]*axisRadii[i])) : 0;
  const sy = axisRadii ? Math.hypot(...axes.map(i => basis[i][1]*axisRadii[i])) : 0;
  // The display frame defines physical scale. Expanding only the raster
  // envelope keeps each pixel at the same projected coordinates.
  const fit = fitViewport && axisRadii && g.state !== 'degenerate';
  const left = fit ? Math.min(0,Math.floor(center[0]-sx-1)) : 0;
  const top = fit ? Math.min(0,Math.floor(center[1]-sy-1)) : 0;
  const right = fit ? Math.max(g.width,Math.ceil(center[0]+sx+1)) : g.width;
  const bottom = fit ? Math.max(g.height,Math.ceil(center[1]+sy+1)) : g.height;
  const width = right-left, height = bottom-top;
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width*height > maxCanvasPixels) {
    throw Error('Expanded permeability canvas exceeds 1,048,576 pixels.');
  }
  const frame = {...g,width,height,origin:[left,top] as Point};
  const pixels = new Uint8ClampedArray(width*height*4).fill(255);
  const stripePixels = [0, 0, 0];
  let inkPixels = 0;
  if (!axisRadii || g.state === 'degenerate') return { ...frame, pixels, inkPixels, stripePixels };

  // Map each orthographic ray into the unit sphere before testing the angular bands.
  const inverseColumn = (column: number): Vec3 => [basis[0][column]/axisRadii[0],
    basis[1][column]/axisRadii[1], basis[2][column]/axisRadii[2]];
  const vx = inverseColumn(0), vy = inverseColumn(1), depth = inverseColumn(2);
  const norm = Math.hypot(...depth);
  if (!Number.isFinite(norm)) return { ...frame, pixels, inkPixels, stripePixels };
  const ray: Vec3 = [depth[0]/norm, depth[1]/norm, depth[2]/norm];
  const tx = dot(vx, ray), ty = dot(vy, ray);
  const dx: Vec3 = [vx[0]-tx*ray[0], vx[1]-tx*ray[1], vx[2]-tx*ray[2]];
  const dy: Vec3 = [vy[0]-ty*ray[0], vy[1]-ty*ray[1], vy[2]-ty*ray[2]];
  const light: Vec3 = [basis[0][2]+.28*basis[0][1], basis[1][2]+.28*basis[1][1], basis[2][2]+.28*basis[2][1]];
  const lightScale = Math.hypot(1, .28);

  for (let y = Math.max(top, Math.floor(center[1]-sy)); y < Math.min(bottom, Math.ceil(center[1]+sy)); y++) {
    for (let x = Math.max(left, Math.floor(center[0]-sx)); x < Math.min(right, Math.ceil(center[0]+sx)); x++) {
      const sampleX = x+.5-center[0], sampleY = center[1]-y-.5;
      const a = sampleX*dx[0]+sampleY*dy[0], b = sampleX*dx[1]+sampleY*dy[1], c = sampleX*dx[2]+sampleY*dy[2];
      const inside = 1-a*a-b*b-c*c;
      if (inside < 0) continue;
      const front = Math.sqrt(inside);
      const u: Vec3 = [a + front*ray[0], b + front*ray[1], c + front*ray[2]];
      const first = +(Math.abs(u[0]) < stripeThreshold);
      const second = +(Math.abs(u[1]) < stripeThreshold);
      const third = +(Math.abs(u[2]) < stripeThreshold);
      const bands = first + second + third;
      stripePixels[0] += first;
      stripePixels[1] += second;
      stripePixels[2] += third;
      const normal: Vec3 = [u[0]/axisRadii[0], u[1]/axisRadii[1], u[2]/axisRadii[2]];
      const shading = g.state === 'schematic' ? (inside < .013 ? .15 : 1) :
        .69 + .31*Math.max(0, dot(normal, light)/(lightScale*Math.hypot(...normal)));
      const at = ((y-top)*width+x-left)*4;
      for (const channel of axes) {
        const color = bands ? (first*colors[0][channel] + second*colors[1][channel] + third*colors[2][channel])/bands
          : baseColor[channel];
        pixels[at+channel] = color*shading;
      }
      inkPixels++;
    }
  }
  return { ...frame, pixels, inkPixels, stripePixels };
}
