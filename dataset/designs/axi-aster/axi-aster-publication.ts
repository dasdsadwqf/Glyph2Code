import { axiAsterGeometry, type AxiAsterData } from './axi-aster.ts';
import { interpolate, quantize } from '../_shared/publication-jpeg-sampling.ts';
import tables from './axi-aster-publication-quantization.json' with {type:'json'};

type RGB = [number, number, number];
const byte = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
const rgb = (color: string): RGB => [1, 3, 5].map(i => Number.parseInt(color.slice(i, i + 2), 16)) as RGB;
const sinc = (value: number) => value === 0 ? 1 : Math.sin(Math.PI * value) / (Math.PI * value);

function weights(input: number, output: number, method: 'box' | 'lanczos') {
  const ratio = input / output;
  const support = method === 'box' ? .5 : 3;
  return Array.from({length: output}, (_, index) => {
    const center = (index + .5) * ratio;
    const first = Math.max(0, Math.floor(center - support * ratio + .5));
    const end = Math.min(input, Math.floor(center + support * ratio + .5));
    const values = Array.from({length: end - first}, (_, i) => {
      const distance = (first + i + .5 - center) / ratio;
      return method === 'box' ? 1 : sinc(distance) * sinc(distance / 3);
    });
    const mass = values.reduce((a, b) => a + b, 0);
    return {first, values: values.map(weight => weight / mass)};
  });
}

function sampleAuthorGrid(paletteIndices: Uint8Array, palette: RGB[], aw: number, ah: number,
  nw: number, nh: number, method: 'box' | 'lanczos') {
  const horizontal = weights(aw, nw, method), vertical = weights(ah, nh, method);
  // The first pass rounds onto the source image's byte grid before the vertical pass.
  const intermediate = new Uint8Array(ah * nw * 3);
  for (let row = 0; row < ah; row++) {
    for (let col = 0; col < nw; col++) {
      const kernel = horizontal[col]!;
      let r = 0, g = 0, b = 0;
      for (let i = 0; i < kernel.values.length; i++) {
        const [red, green, blue] = palette[paletteIndices[row * aw + kernel.first + i]!]!;
        const weight = kernel.values[i]!;
        r += red * weight; g += green * weight; b += blue * weight;
      }
      const index = 3 * (row * nw + col);
      intermediate[index] = byte(r); intermediate[index + 1] = byte(g); intermediate[index + 2] = byte(b);
    }
  }
  const small = new Uint8Array(nh * nw * 3);
  for (let row = 0; row < nh; row++) {
    const kernel = vertical[row]!;
    for (let col = 0; col < nw * 3; col++) {
      let sum = 0;
      for (let i = 0; i < kernel.values.length; i++) {
        sum += intermediate[(kernel.first + i) * nw * 3 + col]! * kernel.values[i]!;
      }
      small[row * nw * 3 + col] = byte(sum);
    }
  }
  return small;
}

function replayJpeg444(samples: Uint8Array, width: number, height: number) {
  const columns = Math.ceil(width / 8) * 8, rows = Math.ceil(height / 8) * 8;
  const luma = new Float64Array(columns * rows), cb = new Float64Array(luma.length), cr = new Float64Array(luma.length);
  for (let row = 0; row < rows; row++) {
    const y = Math.min(row, height - 1);
    for (let col = 0; col < columns; col++) {
      const i = 3 * (y * width + Math.min(col, width - 1));
      const previous = y ? i - 3 * width : i;
      // Independent author-to-publication registration observes a quarter-pixel vertical offset.
      const [r, g, b] = [0, 1, 2].map(c => byte(.75 * samples[i + c]! + .25 * samples[previous + c]!));
      const index = row * columns + col;
      luma[index] = byte(.299 * r! + .587 * g! + .114 * b!);
      cb[index] = byte(128 - .168736 * r! - .331264 * g! + .5 * b!);
      cr[index] = byte(128 + .5 * r! - .418688 * g! - .081312 * b!);
    }
  }
  quantize(luma, columns, rows, tables.luma);
  quantize(cb, columns, rows, tables.chroma);
  quantize(cr, columns, rows, tables.chroma);
  const output = new Float64Array(width * height * 3);
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      const i = row * columns + col, j = 3 * (row * width + col);
      const y = luma[i]!, blue = cb[i]! - 128, red = cr[i]! - 128;
      output[j] = byte(y + 1.402 * red);
      output[j + 1] = byte(y - .344136 * blue - .714136 * red);
      output[j + 2] = byte(y + 1.772 * blue);
    }
  }
  return output;
}

export function axiAsterPublicationPixels(data: AxiAsterData) {
  const spec = data.publicationSampling;
  if (!spec || data.inputKind !== 'display-proxy' || (data.softness ?? 0) !== 0) return null;
  const geometry = axiAsterGeometry(data);
  if (geometry.missingCount || geometry.sectors.length !== 5) return null;
  const [width, height] = data.frame;
  if (geometry.viewBox.some((item,i) => item !== [0,0,width,height][i])) return null;
  const check = (p: unknown): p is [number,number] => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);
  if (!check(spec.authorSize) || !check(spec.nativeSize) || !check(spec.imageScale) || !check(spec.imageOrigin) ||
      ![width,height,...spec.authorSize,...spec.nativeSize].every(x => Number.isSafeInteger(x) && x > 0 && x <= 1600) ||
      spec.nativeSize.some((v,i) => v > 128 || v >= spec.authorSize[i]!) || width > 256 || height > 256 ||
      spec.imageScale.some(v => v <= 0 || v > 4) ||
      !['box','lanczos'].includes(spec.method)) throw Error('Invalid published AxiSketcher sampling configuration');
  const [aw,ah] = spec.authorSize, [nw,nh] = spec.nativeSize, [sx,sy] = spec.imageScale;
  const [left,top] = spec.imageOrigin;
  const dx = sx * nw / aw, dy = sy * nh / ah, radiusScale = (dx + dy) / 2;
  const centerX = (data.center[0] - left) / dx, centerY = (data.center[1] - top) / dy;
  const radius = data.radius / radiusScale, hole = data.hole / radiusScale;
  const halfStroke = .5 * data.outlineWidth / radiusScale, halfSpoke = .5 * data.spokeWidth / radiusScale;
  const sectorSize = 360 / geometry.sectors.length, start = data.startAngle;
  const spokeAngles = geometry.sectors.map(sector => [Math.cos(sector.start * Math.PI / 180), Math.sin(sector.start * Math.PI / 180)]);
  const radii = geometry.sectors.map(sector => (sector.radius ?? 0) / radiusScale);
  const palette = [data.background, data.outlineColor, data.spokeColor, data.hubColor, ...data.colors].map(rgb);
  const matte = palette[0]!;
  for (const [i, color] of palette.entries()) {
    if (i) palette[i] = color.map((value, channel) => byte(matte[channel]! * (1 - data.opacity) + data.opacity * value)) as RGB;
  }
  const indices = new Uint8Array(aw * ah);
  for (let y = 0; y < ah; y++) {
    const py = y + .5 - centerY;
    for (let x = 0; x < aw; x++) {
      const px = x + .5 - centerX, r = Math.sqrt(px * px + py * py);
      if (r > radius + halfStroke) continue;
      const i = y * aw + x;
      if (r < hole) {indices[i] = 3; continue}
      const angle = ((Math.atan2(py, px) * 180 / Math.PI - start) % 360 + 360) % 360;
      const sector = Math.min(radii.length - 1, Math.floor(angle / sectorSize));
      if (r <= radii[sector]!) {indices[i] = sector + 4; continue}
      if (Math.abs(r - radius) < halfStroke) indices[i] = 1;
      if (r < radius && spokeAngles.some(([c,s]) => px*c! + py*s! >= 0 && Math.abs(-px*s! + py*c!) < halfSpoke))
        indices[i] = 2;
    }
  }
  const sampled = sampleAuthorGrid(indices, palette, aw, ah, nw, nh, spec.method);
  const decoded = replayJpeg444(sampled, nw, nh);
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      const px=(col + .5 - left)/sx - .5, py=(row + .5 - top)/sy - .5;
      const x=Math.round(px * 8)/8, y=Math.round(py * 8)/8;
      const offset=4*(row*width+col);
      for (let c=0;c<3;c++) pixels[offset+c] = x < 0 || y < 0 || x > nw-1 || y > nh-1
        ? matte[c]! : interpolate(decoded,nw,nh,x,y,3,c);
      pixels[offset+3]=255;
    }
  }
  return {width,height,pixels};
}
