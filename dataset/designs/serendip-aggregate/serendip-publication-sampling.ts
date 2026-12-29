import { serendipGeometry, type SerendipData } from './serendip.ts';
import { quantize, interpolate } from '../_shared/publication-jpeg-sampling.ts';

const luminanceQuantization = [
  12, 8, 8, 12, 17, 21, 24, 23, 8, 9, 9, 11, 15, 19, 18, 23,
  8, 9, 10, 12, 19, 20, 27, 36, 12, 11, 12, 21, 20, 28, 36, 53,
  17, 15, 19, 20, 30, 39, 51, 59, 21, 19, 20, 28, 39, 51, 59, 59,
  24, 18, 27, 36, 51, 59, 59, 59, 23, 23, 36, 53, 59, 59, 59, 59,
];
const chromaQuantization = [
  13, 11, 13, 16, 20, 20, 29, 37, 11, 14, 14, 14, 16, 20, 26, 32,
  13, 14, 15, 17, 20, 23, 35, 40, 16, 14, 17, 21, 23, 30, 40, 50,
  20, 16, 20, 23, 30, 37, 50, 59, 20, 20, 23, 30, 37, 48, 59, 59,
  29, 26, 35, 40, 50, 59, 59, 59, 37, 32, 40, 50, 59, 59, 59, 59,
];
const clamp = (n: number, max: number) => Math.max(0, Math.min(max, n));
const byte = (n: number) => clamp(Math.round(n), 255);
const color = (hex: string) => [1, 3, 5].map(index => Number.parseInt(hex.slice(index, index + 2), 16));

export function serendipPublicationPixels(data: SerendipData) {
  const sampling = data.publicationSampling;
  if (!sampling || data.inputKind !== 'display-proxy' || data.softness !== 0) return null;
  const geometry = serendipGeometry(data);
  const [width, height] = data.frame;
  if (geometry.viewBox[0] !== 0 || geometry.viewBox[1] !== 0 || geometry.viewBox[2] !== width
    || geometry.viewBox[3] !== height || geometry.meanRadius === null) return null;

  const [ox, oy] = sampling.imageToFrameOffset, [sx, sy] = sampling.imageToFrameScale;
  const block = 16; // Luma and 4:2:0 chroma share this phase in the embedded Figure 3 image.
  const left = Math.floor(-ox / sx / block) * block - block;
  const top = Math.floor(-oy / sy / block) * block - block;
  const cols = Math.ceil((width - ox) / sx / block) * block + block - left;
  const rows = Math.ceil((height - oy) / sy / block) * block + block - top;
  if (![left, top, cols, rows].every(Number.isSafeInteger) || cols <= 0 || rows <= 0 || cols > 576 || rows > 576)
    throw Error('Serendip sampling coordinates out of range');
  const luma = new Float64Array(cols * rows);
  const chromaWidth = cols / 2, chromaHeight = rows / 2;
  const cb = new Float64Array(chromaWidth * chromaHeight), cr = new Float64Array(cb.length);
  const mean = geometry.meanRadius;
  const layers = geometry.rings.map(ring => ({ ...ring, rgb: color(ring.color) }));
  const grid = data.grid;
  const gridRgb = color(grid?.color ?? '#ffffff'), fillRgb = color(data.fillColor), meanRgb = color(data.meanColor);
  const coverage = (distance: number) => clamp(.5 + distance / Math.min(sx, sy), 1);
  const range = (value: number, span: [number, number], full: number) =>
    span[0] === 0 && span[1] === full ? Infinity : Math.min(value - span[0], span[1] - value);
  for (let row = 0; row < rows; row++) {
    const y = oy + (top + row + .5) * sy;
    for (let col = 0; col < cols; col++) {
      const x = ox + (left + col + .5) * sx;
      const gridAlpha = grid ? grid.opacity * Math.max(
        coverage(Math.min(grid.width / 2 - Math.abs(y - grid.y), range(x, grid.xRange, width))),
        coverage(Math.min(grid.width / 2 - Math.abs(x - grid.x), range(y, grid.yRange, height))),
      ) : 0;
      const background = gridRgb.map(value => 255 + (value - 255) * gridAlpha);
      const rgb = background.slice();
      const paint = (opacity: number, values: number[]) => {
        for (let i = 0; i < 3; i++) rgb[i] = rgb[i]! * (1 - opacity) + values[i]! * opacity;
      };
      const radius = Math.hypot(x - data.center[0], y - data.center[1]);
      paint(coverage(mean - radius) * data.fillOpacity, fillRgb);
      paint(coverage(data.meanWidth / 2 - Math.abs(radius - mean)), meanRgb);
      for (const ring of layers) paint(coverage(ring.width / 2 - Math.abs(radius - ring.radius)), ring.rgb);
      const [r, g, b] = rgb.map((value, i) => byte(value * data.opacity + background[i]! * (1 - data.opacity)));
      luma[row * cols + col] = byte(.299 * r! + .587 * g! + .114 * b!);
      const chromaIndex = Math.floor(row / 2) * chromaWidth + Math.floor(col / 2);
      cb[chromaIndex]! += (-.168736 * r! - .331264 * g! + .5 * b! + 128) / 4;
      cr[chromaIndex]! += (.5 * r! - .418688 * g! - .081312 * b! + 128) / 4;
    }
  }

  for (const chroma of [cb, cr]) {
    for (let index = 0; index < chroma.length; index++) chroma[index] = byte(chroma[index]!);
    quantize(chroma, chromaWidth, chromaHeight, chromaQuantization);
  }
  quantize(luma, cols, rows, luminanceQuantization);
  const nativeRgb = new Float64Array(cols * rows * 3);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const bx = (col - .5) / 2, by = (row - .5) / 2;
      const blue = interpolate(cb, chromaWidth, chromaHeight, bx, by) - 128;
      const red = interpolate(cr, chromaWidth, chromaHeight, bx, by) - 128;
      const index = row * cols + col, y = luma[index]!;
      nativeRgb[index * 3] = byte(y + 1.402 * red);
      nativeRgb[index * 3 + 1] = byte(y - .344136 * blue - .714136 * red);
      nativeRgb[index * 3 + 2] = byte(y + 1.772 * blue);
    }
  }
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      const index = (row * width + col) * 4;
      for (let ch = 0; ch < 3; ch++) {
        pixels[index + ch] = interpolate(nativeRgb, cols, rows,
          (col + .5 - ox) / sx - left - .5, (row + .5 - oy) / sy - top - .5, 3, ch);
      }
      pixels[index + 3] = 255;
    }
  }
  return { width, height, pixels };
}
