type Pair = readonly [number, number];
type Box = readonly [number, number, number, number];
type Color = readonly [number, number, number];
type Tap = readonly [number, number];
type Axis = readonly (readonly Tap[])[];
type Trace = readonly (readonly [number, Pair | null])[];

type PrintGeometry = {
  frame: Pair;
  background: string;
  plot: { bounds: Box };
  strips: readonly { bounds: Box; color: string }[];
};

export type SpreadsheetParameterPublication = {
  nativeFrame: Pair;
  x: Axis;
  y: Axis;
} & ({ kind: 'color-map' } | { kind: 'opacity-map'; profile: Trace });

function rgb(color: string): Color {
  if (!/^#[0-9a-f]{6}$/i.test(color)) throw new Error('Invalid printed color');
  return [1, 3, 5].map(offset => Number.parseInt(color.slice(offset, offset + 2), 16)) as unknown as Color;
}

function checkAxis(taps: Axis, output: number, source: number) {
  if (!Array.isArray(taps) || taps.length !== output || taps.some(row =>
    !Array.isArray(row) || row.length < 1 || row.length > 4 || row.some(([at, weight]) =>
      !Number.isInteger(at) || at < -1 || at > source ||
      !Number.isInteger(weight) || weight < 1 || weight > 255))) {
    throw new Error('Invalid source sampling axis');
  }
}

function validBox([x, y, w, h]: Box, width: number, height: number) {
  return [x, y, w, h].every(Number.isInteger) && x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= width && y + h <= height;
}

/** Paint a native palette or stepped opacity trace, then apply the measured separable print filter. */
export function paintSpreadsheetParameterPublication(geometry: PrintGeometry, source: SpreadsheetParameterPublication) {
  const [width, height] = geometry.frame;
  const [nativeWidth, nativeHeight] = source.nativeFrame;
  if (![width, height, nativeWidth, nativeHeight].every(side => Number.isInteger(side) && side > 0 && side <= 512)) {
    throw new Error('Invalid source sample dimensions');
  }
  checkAxis(source.x, width, nativeWidth);
  checkAxis(source.y, height, nativeHeight);
  const gray = rgb(geometry.background);
  const black: Color = [0, 0, 0];
  const native = new Uint8Array(nativeWidth * nativeHeight * 3);
  const rect = (bounds: Box, color: Color) => {
    if (!validBox(bounds, nativeWidth, nativeHeight)) throw new Error('Printed rectangle outside source pixel grid');
    const [x, y, w, h] = bounds;
    for (let py = y; py < y + h; py++) {
      for (let px = x; px < x + w; px++) native.set(color, (py * nativeWidth + px) * 3);
    }
  };
  const [left, top, plotWidth, plotHeight] = geometry.plot.bounds;
  const x = left + 2, y = top + 2, w = plotWidth - 4, h = plotHeight - 4;
  rect([0, 0, nativeWidth, nativeHeight], gray);
  rect(geometry.plot.bounds, black);
  rect([x, y, w, h], gray);

  if (source.kind === 'color-map') {
    for (const strip of geometry.strips) rect(strip.bounds, rgb(strip.color));
  } else if (source.kind === 'opacity-map') {
    const trace = source.profile;
    if (!Array.isArray(trace) || trace.length > w) throw new Error('Invalid published opacity trajectory');
    for (let i = 0; i < trace.length; i++) {
      const [start, vertical] = trace[i]!;
      const end = trace[i + 1]?.[0] ?? w;
      if (start < 0 || end > w || !Number.isInteger(start) || end <= start || (vertical &&
        (!vertical.every(Number.isInteger) || vertical[0] < 0 || vertical[1] > h || vertical[0] >= vertical[1]))) {
        throw new Error('Invalid published opacity trajectory');
      }
      if (vertical) rect([x + start, y + vertical[0], end - start, vertical[1] - vertical[0]], black);
    }
  } else {
    throw new Error('Invalid source sampling type');
  }

  const rgba = new Uint8ClampedArray(width * height * 4);
  for (const [py, row] of source.y.entries()) {
    for (const [px, column] of source.x.entries()) {
      let red = 0, green = 0, blue = 0, total = 0;
      for (const [sy, wy] of row) {
        for (const [sx, wx] of column) {
          const weight = wy * wx;
          const inside = sx >= 0 && sx < nativeWidth && sy >= 0 && sy < nativeHeight;
          const at = (sy * nativeWidth + sx) * 3;
          red += weight * (inside ? native[at]! : gray[0]);
          green += weight * (inside ? native[at + 1]! : gray[1]);
          blue += weight * (inside ? native[at + 2]! : gray[2]);
          total += weight;
        }
      }
      rgba.set([Math.round(red / total), Math.round(green / total), Math.round(blue / total), 255], (py * width + px) * 4);
    }
  }
  return rgba;
}
