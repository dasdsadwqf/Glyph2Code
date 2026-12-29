import { planSbssKernelImageSampling, sampleSbssKernelGray } from '../_shared/sbss-kernel-publication-sampling.ts';

type Point = readonly [number, number];
type Crop = readonly [number, number, number, number];

interface AuthorSourcePlacement {
  readonly nativeOrigin: Point;
  readonly fixedCrop: Crop;
  readonly anchors: readonly [readonly Point[], readonly Point[], readonly Point[]];
}

// Ink centroids measured independently on the lossless source image grid, before PDF sampling.
// Text and marker pixels are always rendered from the input values and the named fonts.
const placements: Readonly<Record<string, AuthorSourcePlacement>> = {
  '2c67dee468d6-p006-bfe43ef70c:1': {
    nativeOrigin: [32, 179], fixedCrop: [193, 270, 298, 375],
    anchors: [
      [[111.2103, 59.2928], [133.3100, 57.9639], [154.8850, 59.8403]],
      [[96.3083, 134.2964], [156.1844, 133.9479]],
      [[82.7087, 203.9942], [108.9842, 207], [136.6248, 203.1708]],
    ],
  },
  '2c67dee468d6-p006-bfe43ef70c:2': {
    nativeOrigin: [32, 848], fixedCrop: [193, 542, 298, 647],
    anchors: [
      [[111.2103, 59.2928], [132.6458, 59.0010], [155.9334, 59.7171]],
      [[118.9005, 134.0360], [155.6822, 137.3360]],
      [[106.3083, 204.0130], [132.8018, 207], [160.0257, 203.5067]],
    ],
  },
};

// Fig. 5 PDF xref 302. The xref is reduced in 2×2 blocks before separable publication sampling.
const sourceSize = [2473, 1257] as const;
const reducedSize = sourceSize.map(dimension => Math.ceil(dimension / 2)) as [number, number];
const nativeSize = [260, 259] as const;
const imageTransform = [1001.5650634765625 / reducedSize[0], 0, 0,
  509.08502197265625 / reducedSize[1], 180, 197.97906494140625] as const;

export function authorPublicationPlacement(key: unknown) {
  if (typeof key !== 'string' || !Object.hasOwn(placements, key)) return null;
  const placement = placements[key];
  const sampling = planSbssKernelImageSampling({ sourceKey: key, nativeImageSize: reducedSize,
    nativeToPage4x: imageTransform, fixedPage4xBounds: placement.fixedCrop });
  return { ...placement, sampling };
}

type RegisteredAuthor = NonNullable<ReturnType<typeof authorPublicationPlacement>>;
export function authorPublicationRows(registration: RegisteredAuthor, score: number | null, initials: string,
  counts: { left: number | null; selected: number | null }) {
  const strings = [score ?? '—', initials, `${counts.left ?? '—'}:${counts.selected ?? '—'}`].map(String);
  if (strings.some((text, i) => text.length !== registration.anchors[i].length)) return null;
  return strings.map((text, i) => ({ text, centers: registration.anchors[i],
    font: `${i === 0 ? 700 : 400} ${i === 1 ? 72 : 36}px "Segoe UI", sans-serif` }));
}

type Rows = NonNullable<ReturnType<typeof authorPublicationRows>>;
type Visibility = { score: boolean; details: boolean; recent: boolean };

// Material Design Icons alarm, v6.9.96 (Apache-2.0).
const alarmPath = 'M12,20A7,7 0 0,1 5,13A7,7 0 0,1 12,6A7,7 0 0,1 19,13A7,7 0 0,1 12,20M12,4A9,9 0 0,0 3,13A9,9 0 0,0 12,22A9,9 0 0,0 21,13A9,9 0 0,0 12,4M12.5,8H11V14L15.75,16.85L16.5,15.62L12.5,13.25V8M7.88,3.39L6.6,1.86L2,5.71L3.29,7.24L7.88,3.39M22,5.72L17.4,1.86L16.11,3.39L20.71,7.25L22,5.72Z';

function makeCanvas(width: number, height: number, alpha: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { alpha, willReadFrequently: true });
  if (!context) throw Error('Published sampling canvas unavailable.');
  return { canvas, context };
}

function paintNative(rows: Rows, visibility: Visibility) {
  const [width,height] = nativeSize;
  const { context } = makeCanvas(width, height, false);
  context.fillStyle = 'white';
  context.fillRect(0, 0, width, height);
  context.fillStyle = 'black';
  context.beginPath();
  context.arc(133, 129, 120, 0, 2 * Math.PI);
  context.fill();
  const size = 90;
  const glyph = makeCanvas(size, size, true);
  glyph.context.fillStyle = 'white';
  glyph.context.textBaseline = 'alphabetic';
  for (const [index, row] of rows.entries()) {
    if ((index === 0 && !visibility.score) || (index === 2 && !visibility.details)) continue;
    glyph.context.font = row.font;
    for (let i = 0; i < row.text.length; i++) {
      glyph.context.clearRect(0, 0, size, size);
      glyph.context.fillText(row.text[i], 8, 72);
      const { data } = glyph.context.getImageData(0, 0, size, size);
      let mass = 0, xMass = 0, yMass = 0;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const coverage = data[4 * (y * size + x) + 3];
          mass += coverage;
          xMass += coverage * (x + .5);
          yMass += coverage * (y + .5);
        }
      }
      if (mass > 0) {
        const [x, y] = row.centers[i];
        context.drawImage(glyph.canvas, x - xMass / mass, y - yMass / mass);
      }
    }
  }
  if (visibility.recent) {
    context.save();
    context.translate(158, 185.25);
    context.scale(1.5, 1.5);
    context.fillStyle = 'white';
    context.fill(new Path2D(alarmPath));
    context.restore();
  }
  return context.getImageData(0, 0, width, height).data;
}

function reduceSourcePatch(registration: RegisteredAuthor, native: Uint8ClampedArray) {
  const [left, top, right, bottom] = registration.sampling.nativePatch;
  const [startX, startY] = registration.nativeOrigin;
  const [width,height] = nativeSize;
  const patch = new Uint8Array((right - left) * (bottom - top));
  const at = (x: number, y: number) => x < 0 || y < 0 || x >= width || y >= height ? 255 : native[4 * (y * width + x)];
  let i = 0;
  for (let row = top; row < bottom; row++) {
    for (let col = left; col < right; col++) {
      const x = col * 2 - startX, y = row * 2 - startY;
      patch[i++] = (at(x, y) + at(x+1, y) + at(x, y+1) + at(x+1, y+1)) >> 2;
    }
  }
  return patch;
}

export function paintPureSuggestAuthorPublication(canvas: HTMLCanvasElement, registration: RegisteredAuthor, rows: Rows,
  visibility: Visibility) {
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) throw Error('Published sampling canvas unavailable.');
  const native = paintNative(rows, visibility);
  const gray = sampleSbssKernelGray(registration.sampling, reduceSourcePatch(registration, native));
  const image = context.createImageData(...registration.sampling.outputSize);
  for (const [i, value] of gray.entries()) {
    image.data[4*i] = image.data[4*i+1] = image.data[4*i+2] = value;
    image.data[4*i+3] = 255;
  }
  context.putImageData(image, 0, 0);
}
