import {interpolate, quantize} from '../_shared/publication-jpeg-sampling.ts';

type Point = readonly [number, number];
type Bounds = readonly [number, number, number, number];

export type TrajectoryChoiceUpPrintProfile = {
  profileKind: 'upward-gaussian-jpeg';
  sourceKey: string;
  frame: Point;
  nativeSize: Point;
  publishedImageBounds: Bounds;
  shaft: {centerX: number; tailY: number; leftRadius: number; rightRadius: number};
  head: {tip: Point; baseY: number; leftX: number; rightX: number};
  softness: number;
  quantization: readonly number[];
};

function validate(profile: TrajectoryChoiceUpPrintProfile) {
  const {frame, nativeSize, publishedImageBounds, shaft, head, softness, quantization} = profile;
  const [left, top, right, bottom] = publishedImageBounds;
  if (profile.profileKind !== 'upward-gaussian-jpeg' ||
      ![...frame, ...nativeSize].every(value => Number.isInteger(value) && value > 0 && value <= 1024) ||
      !profile.sourceKey || ![...publishedImageBounds, ...head.tip, shaft.centerX, shaft.tailY,
        shaft.leftRadius, shaft.rightRadius, head.baseY, head.leftX, head.rightX, softness].every(Number.isFinite) ||
      right <= left || bottom <= top || softness <= 0 || shaft.leftRadius <= 0 || shaft.rightRadius <= 0 ||
      !(head.leftX < head.tip[0] && head.tip[0] < head.rightX && head.tip[1] < head.baseY && head.baseY < shaft.tailY) ||
      quantization.length !== 64 || !quantization.every(value => Number.isInteger(value) && value > 0 && value <= 255)) {
    throw new RangeError('Invalid upward trajectory settings');
  }
}

function normalCdf(distance: number) {
  const z = Math.abs(distance);
  const t = 1 / (1 + .2316419 * z);
  const tail = Math.exp(-.5 * z * z) / Math.sqrt(2 * Math.PI) * t *
    (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return distance >= 0 ? 1 - tail : tail;
}

export function renderTrajectoryChoiceUpPrint(profile: TrajectoryChoiceUpPrintProfile, showHead = true) {
  validate(profile);
  const {frame: [width, height], nativeSize: [nativeWidth, nativeHeight], publishedImageBounds, shaft, head,
    softness, quantization} = profile;
  const [left, top, right, bottom] = publishedImageBounds;
  const [tipX, tipY] = head.tip;
  const headLength = head.baseY - tipY;
  const slopeLeft = (tipX - head.leftX) / headLength;
  const slopeRight = (head.rightX - tipX) / headLength;
  const normLeft = softness * Math.hypot(1, slopeLeft);
  const normRight = softness * Math.hypot(1, slopeRight);
  const paddedWidth = 8 * Math.ceil(nativeWidth / 8);
  const paddedHeight = 8 * Math.ceil(nativeHeight / 8);
  const native = new Float64Array(paddedWidth * paddedHeight);
  for (let row = 0; row < paddedHeight; row++) {
    const y = Math.min(nativeHeight - 1, row) + .5;
    const depth = y - tipY;
    const shaftDepth = normalCdf((shaft.tailY - y) / softness) * normalCdf((y - head.baseY + .8) / softness);
    const headDepth = showHead ? normalCdf(depth / softness) * normalCdf((head.baseY - y) / softness) : 0;
    for (let column = 0; column < paddedWidth; column++) {
      const x = Math.min(nativeWidth - 1, column) + .5;
      const shaftInk = shaftDepth * normalCdf((x - shaft.centerX + shaft.leftRadius) / softness) *
        normalCdf((shaft.centerX + shaft.rightRadius - x) / softness);
      const headInk = headDepth * normalCdf((x - tipX + slopeLeft * depth) / normLeft) *
        normalCdf((tipX + slopeRight * depth - x) / normRight);
      native[row * paddedWidth + column] = Math.round(255 * (1 - Math.max(shaftInk, headInk)));
    }
  }
  quantize(native, paddedWidth, paddedHeight, [...quantization]);
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    const sourceY = (y + .5 - top) * nativeHeight / (bottom - top) - .5;
    const sampleY = Math.min(nativeHeight - 1, Math.floor(sourceY * 256) / 256);
    for (let x = 0; x < width; x++) {
      const sourceX = (x + .5 - left) * nativeWidth / (right - left) - .5;
      const sampleX = Math.min(nativeWidth - 1, Math.floor(sourceX * 256) / 256);
      const inImage = left <= x + .5 && x + .5 < right && top <= y + .5 && y + .5 < bottom;
      const gray = inImage ? Math.floor(interpolate(native, paddedWidth, paddedHeight, sampleX, sampleY)) : 255;
      const pixel = (y * width + x) * 4;
      rgba[pixel] = rgba[pixel + 1] = rgba[pixel + 2] = gray;
      rgba[pixel + 3] = 255;
    }
  }
  return {width, height, rgba};
}
