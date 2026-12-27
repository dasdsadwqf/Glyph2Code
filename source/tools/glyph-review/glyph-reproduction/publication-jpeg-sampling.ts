const basis = Array.from({ length: 8 }, (_, frequency) => Array.from({ length: 8 }, (_, sample) =>
  Math.cos((2 * sample + 1) * frequency * Math.PI / 16) * (frequency ? .5 : Math.sqrt(1 / 8))));
const clamp = (n: number, max: number) => Math.max(0, Math.min(max, n));
const byte = (n: number) => clamp(Math.round(n), 255);
/** Apply one channel of source block quantization to an independently rendered sample plane. */
export function quantize(plane: Float64Array, width: number, height: number, steps: number[]) {
  const rowTransform = new Float64Array(64);
  const coefficients = new Float64Array(64);
  for (let top = 0; top < height; top += 8) {
    for (let left = 0; left < width; left += 8) {
      for (let y = 0; y < 8; y++) {
        for (let u = 0; u < 8; u++) {
          let value = 0;
          for (let x = 0; x < 8; x++) value += (plane[(top + y) * width + left + x]! - 128) * basis[u]![x]!;
          rowTransform[y * 8 + u] = value;
        }
      }
      for (let v = 0; v < 8; v++) {
        for (let u = 0; u < 8; u++) {
          let value = 0;
          for (let y = 0; y < 8; y++) value += rowTransform[y * 8 + u]! * basis[v]![y]!;
          const index = v * 8 + u;
          const step = steps[index]!;
          coefficients[index] = Math.sign(value) * Math.round(Math.abs(value) / step) * step;
        }
      }
      for (let y = 0; y < 8; y++) {
        for (let u = 0; u < 8; u++) {
          let value = 0;
          for (let v = 0; v < 8; v++) value += coefficients[v * 8 + u]! * basis[v]![y]!;
          rowTransform[y * 8 + u] = value;
        }
      }
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          let value = 128;
          for (let u = 0; u < 8; u++) value += rowTransform[y * 8 + u]! * basis[u]![x]!;
          plane[(top + y) * width + left + x] = byte(value);
        }
      }
    }
  }
}

export function interpolate(buffer: Float64Array, stride: number, height: number, x: number, y: number, channels = 1, channel = 0) {
  x = clamp(x, stride - 1);
  y = clamp(y, height - 1);
  const i = Math.floor(x), j = Math.floor(y), s = x - i, t = y - j;
  const i1 = Math.min(i + 1, stride - 1), j1 = Math.min(j + 1, height - 1);
  const at = (column: number, row: number) => buffer[(row * stride + column) * channels + channel]!;
  return (at(i, j) * (1 - s) + at(i1, j) * s) * (1 - t) + (at(i, j1) * (1 - s) + at(i1, j1) * s) * t;
}

