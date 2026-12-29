import { sbssKernelGeometry, type SbssKernelData } from './sbss-kernel.ts';

type Pair = readonly [number, number];
type Edges = readonly [number, number, number, number];
type Affine = readonly [number, 0, 0, number, number, number];
type Weight = { start: number; weights: readonly number[] };
type Role = 'body' | 'inner-bound' | 'outer-bound';

export interface SbssKernelPublicationRegistration {
  readonly sourceKey: string;
  readonly nativeImageSize: Pair;
  readonly nativeToPage4x: Affine;
  readonly fixedPage4xBounds: Edges;
}

export interface SbssKernelImageSamplingPlan {
  readonly outputSize: Pair;
  readonly nativePatch: Edges;
  readonly publicationBounds: Edges;
  readonly horizontal: readonly (Weight | null)[];
  readonly vertical: readonly (Weight | null)[];
}

export interface SbssKernelPublicationPlan extends SbssKernelImageSamplingPlan {
  readonly sourceKey: string;
  readonly nativeCenter: Pair;
  readonly innerRadius: number;
  readonly outerRadius: number;
  readonly innerStrokeWidth: number;
  readonly outerStrokeWidth: number;
}

// One-stage radius-one smoothstep downsampling at the proven publication registration.
// https://github.com/ArtifexSoftware/mupdf/blob/1.28.2/source/fitz/draw-scale-simple.c
export const sbssKernelPublicationProfile = 'native-16x-radial-pdf-cubic-8bit-v1' as const;
const supersamples = 16;
const weightTotal = 256;
const pixelBudget = 1_000_000;
const maxDimension = 16_384;

function numbers(input: unknown, count: number) {
  return Array.isArray(input) && input.length === count && Array.from(input).every(Number.isFinite);
}

function axis(sourceLength: number, start: number, end: number, first: number, last: number) {
  const zoom = (end - start) / sourceLength;
  if (zoom <= .5 || zoom > 1) throw Error('SBSS sampling supports only verified single-stage scaling.');
  const samples: (Weight | null)[] = [];
  let patchStart = sourceLength, patchEnd = 0;
  for (let target = first; target < last; target++) {
    if (target < start || target >= end) {
      samples.push(null);
      continue;
    }
    const at = (target - start + .5) / zoom - .5;
    const left = Math.max(0, Math.ceil(at - 1 / zoom));
    const right = Math.min(sourceLength, Math.floor(at + 1 / zoom) + 1);
    const weights: number[] = [];
    let sum = 0, strongest = 0;
    for (let index = left; index < right; index++) {
      const distance = Math.min(1, Math.abs(index - at) * zoom);
      const value = Math.round((1 - distance) ** 2 * (1 + 2 * distance) * zoom * weightTotal);
      if (value > (weights[strongest] ?? 0)) strongest = index - left;
      weights.push(value);
      sum += value;
    }
    weights[strongest] += weightTotal - sum;
    patchStart = Math.min(patchStart, left);
    patchEnd = Math.max(patchEnd, right);
    samples.push({ start: left, weights });
  }
  if (patchStart >= patchEnd) throw Error('No usable intersection between SBSS frame and published image.');
  return { start: patchStart, end: patchEnd, samples: samples.map(sample =>
    sample ? { start: sample.start - patchStart, weights: sample.weights } : null) };
}

export function planSbssKernelImageSampling(input: SbssKernelPublicationRegistration): SbssKernelImageSamplingPlan {
  const { nativeImageSize, nativeToPage4x, fixedPage4xBounds } = input;
  if (!numbers(nativeImageSize, 2) || !numbers(nativeToPage4x, 6) || !numbers(fixedPage4xBounds, 4) ||
      ![...nativeImageSize, ...fixedPage4xBounds].every(Number.isSafeInteger) ||
      nativeImageSize.some(size => size <= 0 || size > maxDimension)) {
    throw Error('SBSS native image and fixed frame require valid finite dimensions.');
  }
  const [w, h] = nativeImageSize, [sx, b, c, sy, tx, ty] = nativeToPage4x;
  const [x, y, right, bottom] = fixedPage4xBounds;
  if (b !== 0 || c !== 0 || sx <= .5 || sx > 1 || sy <= .5 || sy > 1) {
    throw Error('SBSS sampling supports only verified single-stage scaling without rotation.');
  }
  const width = right - x, height = bottom - y;
  const boundaries = [Math.floor(tx), Math.floor(ty), Math.ceil(tx + sx * w), Math.ceil(ty + sy * h)] as const;
  if (!boundaries.every(Number.isSafeInteger) || width <= 0 || height <= 0 ||
      width > maxDimension || height > maxDimension || width * height > pixelBudget) {
    throw Error('SBSS fixed source frame outside sampling bounds.');
  }
  const horizontal = axis(w, boundaries[0], boundaries[2], x, right);
  const vertical = axis(h, boundaries[1], boundaries[3], y, bottom);
  if ((horizontal.end - horizontal.start) * (vertical.end - vertical.start) > pixelBudget) {
    throw Error('SBSS native sampling window out of range.');
  }
  return { outputSize: [width, height], publicationBounds: boundaries,
    nativePatch: [horizontal.start, vertical.start, horizontal.end, vertical.end],
    horizontal: horizontal.samples, vertical: vertical.samples };
}

export function sampleSbssKernelGray(plan: SbssKernelImageSamplingPlan, patch: Uint8Array | Uint8ClampedArray) {
  const [l, t, r, b] = plan.nativePatch;
  const pw = r - l, ph = b - t;
  const [w, h] = plan.outputSize;
  if (patch.length !== pw * ph) throw Error('SBSS native pixel count differs from registration.');
  const rows = new Uint8Array(w * ph).fill(255);
  for (let y = 0; y < ph; y++) {
    for (const [x, contribution] of plan.horizontal.entries()) {
      if (!contribution) continue;
      let value = 0;
      for (const [i, weight] of contribution.weights.entries()) {
        value += weight * patch[y * pw + contribution.start + i];
      }
      rows[y * w + x] = Math.round(value / weightTotal);
    }
  }
  const output = new Uint8Array(w * h).fill(255);
  for (const [y, contribution] of plan.vertical.entries()) {
    if (!contribution) continue;
    for (let x = 0; x < w; x++) {
      let value = 0;
      for (const [i, weight] of contribution.weights.entries()) {
        value += weight * rows[(contribution.start + i) * w + x];
      }
      output[y * w + x] = Math.round(value / weightTotal);
    }
  }
  return output;
}

export function planSbssKernelPublication(
  data: SbssKernelData,
  registration: SbssKernelPublicationRegistration,
): SbssKernelPublicationPlan {
  if (data?.inputKind !== 'display-proxy' || !registration || data.display?.sourceKey !== registration.sourceKey) {
    throw Error('SBSS sampling must match the verified source window.');
  }
  const geometry = sbssKernelGeometry(data);
  const sampling = planSbssKernelImageSampling(registration);
  const [sx, , , sy, tx, ty] = registration.nativeToPage4x;
  if (sampling.outputSize[0] !== geometry.viewBox[2] || sampling.outputSize[1] !== geometry.viewBox[3] ||
      Math.abs(sx - geometry.scale[0]) > 1e-10 || Math.abs(sy - geometry.scale[1]) > 1e-10) {
    throw Error('SBSS native registration differs from the fixed source frame.');
  }
  const [px, py] = registration.fixedPage4xBounds;
  const [x, y] = geometry.center;
  const nativeCenter = [(px + x - tx) / sx, (py + y - ty) / sy] as const;
  const extent = Math.max(geometry.outer! + geometry.outerStroke / 2, geometry.inner! + geometry.innerStroke / 2);
  const [w, h] = registration.nativeImageSize;
  if (extent > Math.min(nativeCenter[0], nativeCenter[1], w - nativeCenter[0], h - nativeCenter[1])) {
    throw Error('SBSS native image clips the source spatial kernel.');
  }
  return { ...sampling, sourceKey: registration.sourceKey, nativeCenter,
    innerRadius: geometry.inner!, outerRadius: geometry.outer!,
    innerStrokeWidth: geometry.innerStroke, outerStrokeWidth: geometry.outerStroke };
}

export function sbssKernelNativeGray(plan: SbssKernelPublicationPlan, omit?: Role): Uint8ClampedArray {
  const [l, t, r, b] = plan.nativePatch;
  const [cx, cy] = plan.nativeCenter;
  const { innerRadius: inner, outerRadius: outer, innerStrokeWidth, outerStrokeWidth } = plan;
  const band = (radius: number, width: number): Pair => [Math.max(0, radius - width / 2) ** 2, (radius + width / 2) ** 2];
  const outerBand = omit === 'outer-bound' || outerStrokeWidth === 0 ? null : band(outer, outerStrokeWidth);
  const innerBand = omit === 'inner-bound' || innerStrokeWidth === 0 || inner === 0 ? null : band(inner, innerStrokeWidth);
  const body = omit === 'body' ? null : [inner ** 2, outer ** 2] as const;
  const rings = [outerBand, innerBand].filter(part => part !== null);
  const breaks = (body ? [...rings, body] : rings).flat();
  const inBand = ([start, end]: Pair, value: number) => value >= start && value <= end;
  const shade = (radiusSq: number) => rings.some(ring => inBand(ring, radiusSq)) ? 0 :
    body && inBand(body, radiusSq) ? 128 : 255;
  const axisRange = (from: number): Pair => {
    const to = from + 1;
    return [Math.max(from, -to, 0) ** 2, Math.max(Math.abs(from), Math.abs(to)) ** 2];
  };
  const output = new Uint8ClampedArray((r - l) * (b - t));
  let i = 0;
  for (let row = t; row < b; row++) {
    const dy = row - cy;
    const [minY, maxY] = axisRange(dy);
    for (let col = l; col < r; col++) {
      const dx = col - cx;
      const [minX, maxX] = axisRange(dx);
      const low = minX + minY, high = maxX + maxY;
      if (!breaks.some(edge => edge >= low && edge <= high)) {
        output[i++] = shade(low);
        continue;
      }
      let total = 0;
      for (let subY = 0; subY < supersamples; subY++) {
        const yy = (dy + (subY + .5) / supersamples) ** 2;
        for (let subX = 0; subX < supersamples; subX++) {
          total += shade(yy + (dx + (subX + .5) / supersamples) ** 2);
        }
      }
      output[i++] = total / (supersamples * supersamples);
    }
  }
  return output;
}

export function renderSbssKernelPublication(plan: SbssKernelPublicationPlan, omit?: Role): Uint8ClampedArray {
  const gray = sampleSbssKernelGray(plan, sbssKernelNativeGray(plan, omit));
  const rgba = new Uint8ClampedArray(gray.length * 4);
  for (const [i, value] of gray.entries()) {
    rgba.set([value, value, value, 255], 4 * i);
  }
  return rgba;
}

export function paintSbssKernelPublication(canvas: HTMLCanvasElement, plan: SbssKernelPublicationPlan): void {
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) throw Error('SBSS source sampling canvas unavailable.');
  const [width, height] = plan.outputSize;
  const image = context.createImageData(width, height);
  image.data.set(renderSbssKernelPublication(plan));
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  context.putImageData(image, 0, 0);
}
