import symbols from './bombalytics-symbols.json' with { type: 'json' };

interface TieMark {
  readonly x: number;
  readonly baseline: number;
  readonly size: number;
}

type NativeAffine = readonly [readonly [number, number], readonly [number, number]];

const scale = 20;
const width = 43;
const height = 38;
const supersampledWidth = width * scale;
const supersampledHeight = height * scale;
const stride = supersampledWidth + 1;
const channelOffsets = [-1, 0, 1];

// Source-only regular-font coverage model, fitted before reading target windows 2 and 5.
// The six values come from both teams of separate author draw games 8 and 10.
const [shiftX, shiftY, spacing, apertureWidth, apertureHeight, gamma] =
  [0.07392988, 0.15439889, 0.34271597, 1.21419459, 0.94611388, 1.52307462] as const;

function maskIntegral(mask: ImageData) {
  const integral = new Float64Array(stride * (supersampledHeight + 1));
  for (let y = 1; y <= supersampledHeight; y++) {
    let sum = 0;
    for (let x = 1; x <= supersampledWidth; x++) {
      sum += mask.data[((y - 1) * supersampledWidth + x - 1) * 4 + 3]! / 255;
      integral[y * stride + x] = integral[(y - 1) * stride + x]! + sum;
    }
  }
  return integral;
}

function sampleIntegral(integral: Float64Array, x: number, y: number) {
  const px = Math.min(supersampledWidth, Math.max(0, x * scale));
  const py = Math.min(supersampledHeight, Math.max(0, y * scale));
  const ix = Math.floor(px), iy = Math.floor(py);
  const right = Math.min(ix + 1, supersampledWidth);
  const bottom = Math.min(iy + 1, supersampledHeight);
  const dx = px - ix, dy = py - iy;
  const topValue = integral[iy * stride + ix]! * (1 - dx) + integral[iy * stride + right]! * dx;
  const lowerValue = integral[bottom * stride + ix]! * (1 - dx) + integral[bottom * stride + right]! * dx;
  return topValue * (1 - dy) + lowerValue * dy;
}

/** Repaint a regular author draw outline through an explicit native LCD aperture. */
export function paintBombalyticsDrawOptics(
  ctx: CanvasRenderingContext2D, icon: TieMark, [[sx, tx], [sy, ty]]: NativeAffine,
) {
  const units = symbols.font.unitsPerEm;
  const unit = icon.size / units;
  const left = Math.floor(sx * icon.x + tx) - 21;
  const top = Math.floor(sy * (icon.baseline - 1040 * unit) + ty) - 7;
  const mask = new OffscreenCanvas(supersampledWidth, supersampledHeight)
    .getContext('2d', { willReadFrequently: true });
  if (!mask) throw new Error('Cannot create Bombalytics draw overlay.');
  const outline = symbols.icons.tie;
  const x = sx * (icon.x - outline.advanceWidth * unit / 2) + tx;
  const y = sy * icon.baseline + ty;
  mask.setTransform(scale * sx * unit, 0, 0, -scale * sy * unit, scale * (x - left), scale * (y - top));
  mask.fill(new Path2D(outline.d));
  const integral = maskIntegral(mask.getImageData(0, 0, supersampledWidth, supersampledHeight));
  const patch = ctx.getImageData(left, top, width, height);
  const area = apertureWidth * apertureHeight * scale * scale;
  for (let y = 0; y < height; y++) {
    const yc = y + 0.5 - shiftY;
    const y0 = yc - apertureHeight / 2, y1 = yc + apertureHeight / 2;
    for (let x = 0; x < width; x++) {
      for (const [channel, offset] of channelOffsets.entries()) {
        const xc = x + 0.5 - shiftX + spacing * offset;
        const x0 = xc - apertureWidth / 2, x1 = xc + apertureWidth / 2;
        const measure = sampleIntegral(integral, x1, y1) - sampleIntegral(integral, x0, y1) -
          sampleIntegral(integral, x1, y0) + sampleIntegral(integral, x0, y0);
        const alpha = Math.min(1, Math.max(0, measure / area)) ** gamma;
        const pixel = (y * width + x) * 4 + channel;
        patch.data[pixel] = patch.data[pixel]! * (1 - alpha);
      }
    }
  }
  ctx.putImageData(patch, left, top);
}
