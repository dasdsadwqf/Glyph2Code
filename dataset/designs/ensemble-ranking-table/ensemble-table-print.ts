import palette from '../_shared/ensemble-rank-palette.json' with { type: 'json' };

type Stroke = readonly [center: number, width: number, blur: number];
type Ink = readonly [offsetX: number, offsetY: number, scaleX: number, scaleY: number,
  expansion: number, softness: number, opacity: number];
type Axis = readonly [step: number, offset: number];
export type TablePrint = {
  frame: [number, number];
  nativeX: Axis;
  nativeY: Axis;
  vertical: Stroke[];
  horizontal: Stroke[];
  ink: Record<string, Ink>;
  decimal: [centerX: number, centerY: number, radiusX: number, radiusY: number, softness: number, opacity: number];
};
export type TableScore = { widths: number[]; tones: number[]; height: number; score: number };

const SCALE = 16;
const TILE_WIDTH = 12;
const TILE_HEIGHT = 23;
const SLOT_EDGES = [609, 620, 624, 634, 646];
const COLUMN_STARTS = [327, 393, 463, 532];
const DEFAULT_INK: Ink = [0, .3, 1, 1, .04, .24, .98];
const cache = new Map<string, Float64Array>();

function normalCdf(value: number) {
  const scale = 1 / (1 + .2316419 * Math.abs(value));
  const tail = Math.exp(-value * value / 2) / Math.sqrt(2 * Math.PI) * scale *
    (.31938153 + scale * (-.356563782 + scale * (1.781477937 + scale * (-1.821255978 + 1.330274429 * scale))));
  return value >= 0 ? 1 - tail : tail;
}

function squaredDistance(mask: Uint8Array, width: number, height: number, target: number) {
  // In each row and column, find the lower envelope of squared distances.
  const data = Float64Array.from(mask, pixel => pixel === target ? 0 : 1e8);
  const longest = Math.max(width, height);
  const positions = new Int32Array(longest);
  const limits = new Float64Array(longest + 1);
  const line = new Float64Array(longest);
  function pass(start: number, stride: number, length: number) {
    for (let i = 0; i < length; i++) line[i] = data[start + stride * i];
    let last = 0;
    positions[0] = 0;
    limits[0] = -Infinity;
    limits[1] = Infinity;
    for (let next = 1; next < length; next++) {
      const cross = (p: number) => (line[next] - line[p] + next * next - p * p) / (2 * (next - p));
      let boundary = cross(positions[last]);
      while (boundary <= limits[last]) boundary = cross(positions[--last]);
      positions[++last] = next;
      limits[last] = boundary;
      limits[last + 1] = Infinity;
    }
    last = 0;
    for (let i = 0; i < length; i++) {
      while (limits[last + 1] < i) last++;
      const pixel = positions[last];
      data[start + stride * i] = (i - pixel) ** 2 + line[pixel];
    }
  }
  for (let y = 0; y < height; y++) pass(y * width, 1, width);
  for (let x = 0; x < width; x++) pass(x, width, height);
  return data;
}

function numeralDistance(character: string) {
  const existing = cache.get(character);
  if (existing) return existing;
  const canvas = document.createElement('canvas');
  canvas.width = TILE_WIDTH * SCALE;
  canvas.height = TILE_HEIGHT * SCALE;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Cannot rasterize Calibri numerals');
  ctx.font = '300px Calibri';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(character, 6 * SCALE, 17.5 * SCALE);
  const rgba = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const mask = Uint8Array.from({ length: canvas.width * canvas.height },
    (_, pixel) => Number(rgba[pixel * 4 + 3] > 120));
  const toOutside = squaredDistance(mask, canvas.width, canvas.height, 0);
  const toInside = squaredDistance(mask, canvas.width, canvas.height, 1);
  const field = toOutside.map((distance, index) => (Math.sqrt(distance) - Math.sqrt(toInside[index])) / SCALE);
  cache.set(character, field);
  return field;
}

function distanceAt(field: Float64Array, x: number, y: number) {
  const width = TILE_WIDTH * SCALE;
  const height = TILE_HEIGHT * SCALE;
  if (x < 0 || y < 0 || x > width - 1 || y > height - 1) return -9;
  const left = Math.floor(x);
  const top = Math.floor(y);
  const right = Math.min(left + 1, width - 1);
  const bottom = Math.min(top + 1, height - 1);
  const fx = x - left;
  const fy = y - top;
  const upper = field[top * width + left] * (1 - fx) + field[top * width + right] * fx;
  const lower = field[bottom * width + left] * (1 - fx) + field[bottom * width + right] * fx;
  return upper * (1 - fy) + lower * fy;
}

function numeralInk(character: string, ink: Ink, slot: number, width: number) {
  const [offsetX, offsetY, stretchX, stretchY, expansion, softness, opacity] = ink;
  const field = numeralDistance(character);
  const phase = slot === 2 ? .20 : 0;
  return Float64Array.from({ length: width * TILE_HEIGHT }, (_, index) => {
    const x = index % width;
    const y = Math.floor(index / width);
    let amount = 0;
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        const tx = ((x + (i + .5) / 4 - offsetX - phase - 6) / stretchX + 6) * SCALE - .5;
        const ty = ((y + (j + .5) / 4 - offsetY - 17.5) / stretchY + 17.5) * SCALE - .5;
        amount += normalCdf((distanceAt(field, tx, ty) + expansion) / softness);
      }
    }
    return opacity * amount / 16;
  });
}

function decimalInk(decimal: TablePrint['decimal'], width: number) {
  const [cx, cy, rx, ry, softness, opacity] = decimal;
  return Float64Array.from({ length: width * TILE_HEIGHT }, (_, index) => {
    const x = index % width;
    const y = Math.floor(index / width);
    let amount = 0;
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        const radius = Math.hypot((x + (i + .5) / 8 - cx) / rx, (y + (j + .5) / 8 - cy) / ry);
        amount += normalCdf((1 - radius) * Math.min(rx, ry) / softness);
      }
    }
    return opacity * amount / 64;
  });
}

function strokeTransmission(at: number, strokes: Stroke[]) {
  return strokes.reduce((through, [center, width, blur]) => {
    if (Math.abs(at + .5 - center) > width / 2 + 8 * blur + 1) return through;
    let opacity = 0;
    for (let sample = 0; sample < 24; sample++) {
      const delta = at + (sample + .5) / 24 - center;
      opacity += normalCdf((delta + width / 2) / blur) - normalCdf((delta - width / 2) / blur);
    }
    return through * (1 - opacity / 24);
  }, 1);
}

function colorAt(tone: number) {
  const coordinate = (tone + 1) / 2 * (palette.length - 1);
  const left = Math.min(palette.length - 2, Math.floor(coordinate));
  const fraction = coordinate - left;
  return palette[left].map((value, index) => value * (1 - fraction) + palette[left + 1][index] * fraction);
}

export function paintTableScore(ctx: CanvasRenderingContext2D, style: TablePrint, data: TableScore) {
  const valid = (value: number, low: number, high: number) => Number.isFinite(value) && value >= low && value <= high;
  if (!Array.isArray(data.widths) || data.widths.length !== 4 || !data.widths.every(v => valid(v, 12, 64)) ||
      !Array.isArray(data.tones) || data.tones.length !== 4 || !data.tones.every(v => valid(v, -1, 1)) ||
      !valid(data.height, 10, 26) || !valid(data.score, 0, 1)) {
    throw new RangeError('Invalid EnsembleLens score or display values');
  }
  const [width, height] = style.frame;
  const image = ctx.createImageData(width, height);
  const digits = [...data.score.toFixed(2)].map((character, slot) => {
    const span = SLOT_EDGES[slot + 1] - SLOT_EDGES[slot];
    return character === '.' ? decimalInk(style.decimal, span) :
      numeralInk(character, style.ink[character] ?? DEFAULT_INK, slot, span);
  });
  const colors = data.tones.map(colorAt);
  const horizontal = Float64Array.from({ length: 31 }, (_, i) => strokeTransmission(i + 29, style.horizontal));
  const vertical = Float64Array.from({ length: 329 }, (_, i) => strokeTransmission(i + 326, style.vertical));
  for (let y = 0; y < height; y++) {
    const row = Math.floor((y + .5) * style.nativeY[0] + style.nativeY[1]);
    for (let x = 0; x < width; x++) {
      const column = Math.floor((x + .5) * style.nativeX[0] + style.nativeX[1]);
      const bar = COLUMN_STARTS.findIndex((left, i) => column >= left && column < left + data.widths[i] + 1);
      const color = bar >= 0 && row >= 45 - data.height / 2 && row < 45 + data.height / 2 ?
        colors[bar] : [255, 255, 255];
      let transmission = vertical[column - 326] * horizontal[row - 29];
      const slot = SLOT_EDGES.findIndex((left, i) => column >= left && column < SLOT_EDGES[i + 1]);
      if (slot >= 0 && row >= 34 && row < 57) {
        const span = SLOT_EDGES[slot + 1] - SLOT_EDGES[slot];
        transmission *= 1 - digits[slot][(row - 34) * span + column - SLOT_EDGES[slot]];
      }
      const offset = 4 * (y * width + x);
      for (let channel = 0; channel < 3; channel++) image.data[offset + channel] = color[channel] * transmission;
      image.data[offset + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
}
