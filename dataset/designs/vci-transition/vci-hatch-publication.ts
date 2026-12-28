type Bounds = readonly [number, number, number, number];
type Run = {x: number; y: number; width: number; fill: string};

export interface VciHatchPublication {
  nativeWidth: number;
  nativeHeight: number;
  pitch: number;
  period: number;
  rowPhase: number;
  phases: Bounds;
  colors: readonly [string, string, string];
  offsets: Bounds;
  decode: 1 | 2;
  clippedRight: number;
  clippedBottom: number;
}

function modulo(value: number, period: number) {
  return ((value % period) + period) % period;
}

/** Generate the outer transition and inner dark band on the texture's regular lattice. */
export function vciHatchRows(texture: VciHatchPublication): Uint8Array {
  const {nativeWidth: width, nativeHeight: height, pitch, period, phases, rowPhase} = texture;
  if (![width, height, period].every(Number.isSafeInteger) || width < 1 || height < 1 ||
      width * height > 262144 || period < 1 || !Number.isFinite(pitch) || pitch <= 0 ||
      !Number.isFinite(rowPhase) || phases.some(value => !Number.isFinite(value))) {
    throw Error('Invalid VCI hatch lattice');
  }
  const rows = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    const group = Math.max(0, Math.ceil((y + 1 + rowPhase) / pitch) - 1);
    const [outerStart, outerEnd, inkStart, inkEnd] = phases.map(phase => Math.floor(phase - pitch * group));
    for (let x = 0; x < width; x++) {
      rows[y * width + x] = modulo(x - inkStart!, period) < inkEnd! - inkStart! ? 0 :
        modulo(x - outerStart!, period) < outerEnd! - outerStart! ? 1 : 2;
    }
  }
  return rows;
}

function weights(input: number, output: number) {
  const ratio = output / input;
  const radius = Math.max(1, 1 / ratio);
  return Array.from({length: output}, (_, index) => {
    const source = (index + .5) / ratio - .5;
    const cells: {sample: number; weight: number}[] = [];
    for (let sample = Math.max(0, Math.ceil(source - radius)); sample <= Math.min(input - 1, Math.floor(source + radius)); sample++) {
      const t = Math.max(0, 1 - Math.abs(source - sample) / radius);
      cells.push({sample, weight: Math.round(256 * t * t * (3 - 2 * t) * Math.min(1, ratio))});
    }
    const peak = cells.reduce((a, b) => a.weight >= b.weight ? a : b);
    peak.weight += 256 - cells.reduce((total, cell) => total + cell.weight, 0);
    return cells;
  });
}

function channel(color: string, offset: number) {
  return Number.parseInt(color.slice(offset * 2 + 1, offset * 2 + 3), 16);
}

function sampledTexture(texture: VciHatchPublication, width: number, height: number) {
  const source = vciHatchRows(texture);
  const factor = texture.decode;
  if (factor !== 1 && factor !== 2) throw Error('Invalid VCI decode factor');
  const sw = Math.ceil(texture.nativeWidth / factor), sh = Math.ceil(texture.nativeHeight / factor);
  const rgb = texture.colors.map(color => [channel(color, 0), channel(color, 1), channel(color, 2)]);
  const decoded = (x: number, y: number, c: number) => {
    let value = 0, count = 0;
    for (let row = y * factor; row < Math.min((y + 1) * factor, texture.nativeHeight); row++) {
      for (let col = x * factor; col < Math.min((x + 1) * factor, texture.nativeWidth); col++) {
        value += rgb[source[row * texture.nativeWidth + col]!]![c]!;
        count++;
      }
    }
    return Math.floor(value / count);
  };
  const cols = weights(sw, width), rows = weights(sh, height);
  const horizontal = new Uint8Array(sh * width * 3);
  for (let y = 0; y < sh; y++) {
    for (const [x, cells] of cols.entries()) {
      for (let c = 0; c < 3; c++) {
        const sum = cells.reduce((value, {sample, weight}) => value + decoded(sample, y, c) * weight, 0);
        horizontal[(y * width + x) * 3 + c] = (sum + 128) >> 8;
      }
    }
  }
  return rows.map(cells => {
    const result = new Uint8Array(width * 3);
    for (let i = 0; i < result.length; i++) {
      const sum = cells.reduce((value, {sample, weight}) => value + horizontal[sample * width * 3 + i]! * weight, 0);
      result[i] = (sum + 128) >> 8;
    }
    return result;
  });
}

export function sampleVciHatch(texture: VciHatchPublication, bar: Bounds, width: number, height: number): Run[] {
  const image = bar.map((value, index) => value + texture.offsets[index]!);
  const x0 = Math.floor(image[0]!), y0 = Math.floor(image[1]!);
  const x1 = Math.ceil(image[2]!), y1 = Math.ceil(image[3]!);
  if (x1 <= x0 || y1 <= y0 || (x1 - x0) * (y1 - y0) > 262144) return [];
  const right = Math.min(width, x1 - texture.clippedRight);
  const bottom = Math.min(height, y1 - texture.clippedBottom);
  if (right <= Math.max(0, x0) || bottom <= Math.max(0, y0)) return [];
  const rows = sampledTexture(texture, x1 - x0, y1 - y0);
  const marks: Run[] = [];
  for (let y = Math.max(0, y0); y < bottom; y++) {
    const row = rows[y - y0]!;
    for (let x = Math.max(0, x0); x < right; x++) {
      const offset = (x - x0) * 3;
      const fill = '#' + ((row[offset]! << 16) + (row[offset + 1]! << 8) + row[offset + 2]!)
        .toString(16).padStart(6, '0');
      const previous = marks.at(-1);
      if (previous?.y === y && previous.fill === fill) previous.width++;
      else marks.push({x, y, width: 1, fill});
    }
  }
  return marks;
}
