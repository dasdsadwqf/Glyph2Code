import { vowelGridGeometry, type VowelGridInput } from './poem-vowel-grid.ts';

type Point = readonly [number, number];
type Rgb = readonly [number, number, number];
interface Placement {
  readonly firstCell: Point;
  readonly fixedOrigin: Point;
  readonly frame: Point;
}

// Figure 2's two panels share the native grid. The first native cell in each panel anchors the common spacing.
const placements: Readonly<Record<string, Placement>> = {
  '9824dd305a54-p005-6b84545d5b:1': { firstCell: [118.50343, 34.39572], fixedOrigin: [531, 496], frame: [137, 140] },
  '9824dd305a54-p005-6b84545d5b:2': { firstCell: [327.50389, 33.85744], fixedOrigin: [1008, 494], frame: [138, 140] },
};
const step = [19.5626614, 18.8949743] as const;
const radius = 7.513;
const sourceSize = [376, 94] as const;
// Integer page-space envelope of xref 317 at the original 4× reference scale.
const pageImage = [282, 441, 1144, 658] as const;
const sampleOffsets = [.125, .375, .625, .875] as const;

function sourceColor(x: number, y: number,
  cell: { x: number; y: number; shape: 'circle' | 'square'; color: Rgb }): Rgb {
  let hits = 0;
  for (const dx of sampleOffsets) {
    for (const dy of sampleOffsets) {
      const u = x + dx - cell.x, v = y + dy - cell.y;
      const distance = cell.shape === 'circle' ? u*u + v*v : Math.max(u*u, v*v);
      if (distance < radius*radius) hits++;
    }
  }
  const alpha = Math.round(hits * 255 / 16) / 255;
  const blend = (channel: number) => Math.round(255 - (255 - channel) * alpha);
  return [blend(cell.color[0]), blend(cell.color[1]), blend(cell.color[2])];
}

function hexRgb(color: string): Rgb {
  const channel = (start: number) => Number.parseInt(color.slice(start, start + 2), 16);
  return [channel(1), channel(3), channel(5)];
}

export function vowelGridPublicationPixels(data: VowelGridInput) {
  if (data.inputKind !== 'source-example' || !Object.hasOwn(placements, data.sourceKey)) return null;
  const { firstCell: [firstX, firstY], fixedOrigin: [left, top], frame: [width, height] } = placements[data.sourceKey];
  if (data.layout.frame[0] !== width || data.layout.frame[1] !== height) return null;
  const [sourceWidth, sourceHeight] = sourceSize;
  const [x0,y0,x1,y1] = pageImage;
  const cells = vowelGridGeometry(data).cells.map(cell => ({
    x: firstX + cell.column * step[0],
    y: firstY + cell.row * step[1],
    shape: cell.shape as 'circle' | 'square',
    color: hexRgb(cell.color),
  }));
  const native = new Uint8ClampedArray(sourceWidth * sourceHeight * 4).fill(255);
  for (const cell of cells) {
    for (let y = Math.floor(cell.y - radius); y < Math.ceil(cell.y + radius); y++) {
      for (let x = Math.floor(cell.x - radius); x < Math.ceil(cell.x + radius); x++) {
        native.set(sourceColor(x, y, cell),4*(y*sourceWidth+x));
      }
    }
  }
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let row = 0; row < height; row++) {
    const y = Math.floor((top + row + .5 - y0) * sourceHeight / (y1 - y0));
    for (let col = 0; col < width; col++) {
      const x = Math.floor((left + col + .5 - x0) * sourceWidth / (x1 - x0));
      const start = 4 * (y * sourceWidth + x);
      rgba.set(native.subarray(start,start+4),4*(row*width+col));
    }
  }
  return { width,height,rgba };
}
