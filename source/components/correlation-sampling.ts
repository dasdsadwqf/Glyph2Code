type Pair = readonly [number, number];
export type CorrelationRGB = readonly [number, number, number];
export type CorrelationSampling = {
  origin: Pair;
  step: Pair;
  center: Pair;
  edgeBasis: readonly [Pair, Pair, Pair];
  stroke: Pair;
};

type Region = { left: number; top: number; right: number; bottom: number };
const background = 'rgb(128, 128, 128)';

function region(center: Pair, extent: Pair, uncertainty: number, inset = 0): Region {
  const [dx, dy] = extent.map(length => length * (1 - uncertainty) / 2 - inset);
  return { left: center[0] - dx, right: center[0] + dx, top: center[1] - dy, bottom: center[1] + dy };
}

function coverage(r: Region, x: number, y: number) {
  const width = Math.max(0, Math.min(x + 1, r.right) - Math.max(x, r.left));
  const height = Math.max(0, Math.min(y + 1, r.bottom) - Math.max(y, r.top));
  return width * height;
}

export function sampledCorrelationPaths(frame: Pair, sampling: CorrelationSampling,
  uncertainty: readonly number[], fill: CorrelationRGB, stroke: CorrelationRGB) {
  const {center, edgeBasis, origin, step} = sampling;
  const middle = region(center, edgeBasis[1], uncertainty[1]);
  const rings = ([0, 2] as const).map((index, n) => ({
    outside: region(center, edgeBasis[index], uncertainty[index], -sampling.stroke[n] / 2),
    inside: region(center, edgeBasis[index], uncertainty[index], sampling.stroke[n] / 2),
  }));

  const [width, height] = frame;
  const x0 = Math.floor(origin[0]), y0 = Math.floor(origin[1]);
  const columns = Math.floor(origin[0] + (width - 1) * step[0]) - x0 + 2;
  const rows = Math.floor(origin[1] + (height - 1) * step[1]) - y0 + 2;
  const native = new Uint8Array(columns * rows * 3);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const i = (y * columns + x) * 3;
      const mid = coverage(middle, x + x0, y + y0);
      const ink = rings.reduce((amount, {outside, inside}) => {
        const opacity = coverage(outside, x + x0, y + y0) - coverage(inside, x + x0, y + y0);
        return amount + opacity * (1 - amount);
      }, 0);
      for (let channel = 0; channel < 3; channel++) {
        const color = 128 + (fill[channel] - 128) * mid;
        native[i + channel] = Math.round(color + (stroke[channel] - color) * ink);
      }
    }
  }

  const paths = new Map<string, string>();
  function flush(color: string, start: number, end: number, y: number) {
    if (color === background || start === end) return;
    const run = end - start;
    paths.set(color, (paths.get(color) ?? '') + `M${start} ${y}h${run}v1h-${run}z`);
  }

  for (let y = 0; y < height; y++) {
    const sy = origin[1] + y * step[1] - y0;
    const row = Math.floor(sy);
    const v = sy - row;
    let previous = background, start = 0;
    for (let x = 0; x < width; x++) {
      const sx = origin[0] + x * step[0] - x0;
      const column = Math.floor(sx);
      const u = sx - column;
      const i = (row * columns + column) * 3;
      const below = i + columns * 3;
      const rgb = [0, 1, 2].map(n => Math.round(
        (native[i + n] * (1 - u) + native[i + n + 3] * u) * (1 - v)
        + (native[below + n] * (1 - u) + native[below + n + 3] * u) * v,
      ));
      const color = `rgb(${rgb.join(', ')})`;
      if (color !== previous) {
        flush(previous, start, x, y);
        previous = color;
        start = x;
      }
    }
    flush(previous, start, width, y);
  }
  return Array.from(paths, ([fill, path]) => ({fill, path}));
}
