import type {Vec3} from './tensor.ts';

export type ManifoldNormalLighting = {
  order: number;
  coefficients: readonly number[];
  printSamplingSigma?: number;
  printGrid?: ManifoldPrintGrid;
};

export type ManifoldPrintGrid = {
  frame: readonly [number, number];
  pitch: readonly [number, number];
  origin: readonly [number, number];
};

function normalisation(degree: number, mode: number) {
  let ratio = 1;
  for (let n = degree - mode + 1; n <= degree + mode; n++) ratio /= n;
  return Math.sqrt((2 * degree + 1) * ratio / (4 * Math.PI));
}

/** Coefficients are ordered by degree, with m=0 followed by Re/Im pairs for positive m. */
export function manifoldNormalLighting(profile: unknown): ((normal: Vec3) => number) | undefined {
  if (profile === undefined) return undefined;
  if (!profile || typeof profile !== 'object') throw new Error('invalid normal lighting profile');
  const {order, coefficients} = profile as Partial<ManifoldNormalLighting>;
  if (typeof order !== 'number' || !Number.isInteger(order) || order < 0 || order > 6 ||
      !Array.isArray(coefficients) || coefficients.length !== (order + 1) ** 2 ||
      Array.from(coefficients).some(value => !Number.isFinite(value) || Math.abs(value) > 8192)) {
    throw new Error('invalid normal lighting coefficients');
  }
  const layers = Array.from({length: order + 1}, (_, mode) =>
    Array.from({length: order - mode + 1}, (_unused, i) => {
      const degree = mode + i;
      const index = degree ** 2 + (mode ? 2 * mode - 1 : 0);
      const scale = normalisation(degree, mode);
      return [coefficients[index]! * scale, mode ? coefficients[index + 1]! * scale : 0] as const;
    }));

  return ([x, y, z]) => {
    const vertical = Math.max(-1, Math.min(1, z));
    const azimuth = Math.atan2(y, x);
    const horizontal = Math.sqrt(Math.max(0, 1 - vertical ** 2));
    let luminance = 0;
    let diagonal = 1;
    for (let mode = 0; mode <= order; mode++) {
      const cosine = Math.cos(mode * azimuth);
      const sine = Math.sin(mode * azimuth);
      const terms = layers[mode]!;
      let last = 0;
      let current = diagonal;
      for (let i = 0; i < terms.length; i++) {
        const degree = mode + i;
        const [real, imag] = terms[i]!;
        luminance += current * (real * cosine + imag * sine);
        const next = ((2 * degree + 1) * vertical * current - (degree + mode) * last) / (i + 1);
        last = current;
        current = next;
      }
      diagonal *= -(2 * mode + 1) * horizontal;
    }
    return luminance;
  };
}

/** Approximate the subpixel filtering of a published embedded image. */
export function softenManifoldPublication(pixels: Uint8ClampedArray, width: number, height: number,
  sigma: number, background: Vec3) {
  const radius = Math.floor(4 * sigma + .5);
  const weights = Array.from({length: 2 * radius + 1}, (_, i) =>
    Math.exp(-.5 * ((i - radius) / sigma) ** 2));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const kernel = weights.map(weight => weight / total);
  const horizontal = new Float64Array(width * height * 3);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const offset = (y * width + x) * 3;
    for (let i = 0; i < kernel.length; i++) {
      const sample = x + i - radius;
      for (let channel = 0; channel < 3; channel++) {
        const value = sample < 0 || sample >= width ? background[channel]! : pixels[(y * width + sample) * 4 + channel]!;
        horizontal[offset + channel] += kernel[i]! * value;
      }
    }
  }
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const offset = (y * width + x) * 4;
    for (let channel = 0; channel < 3; channel++) {
      let value = 0;
      for (let i = 0; i < kernel.length; i++) {
        const sample = y + i - radius;
        const intensity = sample < 0 || sample >= height ? background[channel]!
          : horizontal[(sample * width + x) * 3 + channel]!;
        value += kernel[i]! * intensity;
      }
      pixels[offset + channel] = value;
    }
  }
}

/** Interpolate computed native samples with a separable cubic spline and reflected edges. */
export function sampleManifoldPrintGrid(native: Uint8ClampedArray, grid: ManifoldPrintGrid,
  width: number, height: number) {
  const [columns, rows] = grid.frame;
  // Only monochrome comparison surfaces use this grid.
  const coefficients = Float64Array.from({length: columns * rows}, (_, i) => native[4 * i]!);
  const diagonal = new Float64Array(Math.max(columns, rows));
  const splineLine = (start: number, stride: number, count: number) => {
    diagonal[0] = 4;
    coefficients[start] *= 6;
    for (let i = 1; i < count; i++) {
      const offset = start + i * stride;
      const lower = i === count - 1 ? 2 : 1;
      const factor = lower / diagonal[i - 1]!;
      diagonal[i] = 4 - factor * (i === 1 ? 2 : 1);
      coefficients[offset] = 6 * coefficients[offset]! - factor * coefficients[offset - stride]!;
    }
    coefficients[start + (count - 1) * stride] /= diagonal[count - 1]!;
    for (let i = count - 2; i >= 0; i--) {
      const offset = start + i * stride;
      coefficients[offset] = (coefficients[offset]! - (i === 0 ? 2 : 1) * coefficients[offset + stride]!) / diagonal[i]!;
    }
  };
  for (let y = 0; y < rows; y++) splineLine(y * columns, 1, columns);
  for (let x = 0; x < columns; x++) splineLine(x, columns, rows);
  const samples = (size: number, limit: number, origin: number, pitch: number) =>
    Array.from({length: size}, (_, pixel) => {
      const coordinate = (pixel + .5 - origin) / pitch - .5;
      const first = Math.floor(coordinate) - 1;
      return Array.from({length: 4}, (_unused, i) => {
        const index = first + i;
        const distance = Math.abs(coordinate - index);
        const weight = distance < 1 ? (4 - 6 * distance ** 2 + 3 * distance ** 3) / 6 : (2 - distance) ** 3 / 6;
        const reflected = index < 0 ? -index : index >= limit ? 2 * limit - 2 - index : index;
        return {index: reflected, weight};
      });
    });
  const horizontal = samples(width, columns, grid.origin[0], grid.pitch[0]);
  const vertical = samples(height, rows, grid.origin[1], grid.pitch[1]);
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (const [y, yWeights] of vertical.entries()) for (const [x, xWeights] of horizontal.entries()) {
    let value = 0;
    for (const row of yWeights) for (const column of xWeights) {
      value += coefficients[row.index * columns + column.index]! * row.weight * column.weight;
    }
    pixels.set([value, value, value, 255], (y * width + x) * 4);
  }
  return pixels;
}
