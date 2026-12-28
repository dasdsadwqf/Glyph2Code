type Tap = [nativePixel: number, weight: number];
type Box = [left: number, top: number, right: number, bottom: number];

export interface NativeLabelProfile {
  frame: [number, number];
  font: string;
  fontSampleSize: number;
  sourceFontSize: number;
  sourceLabelAnchors: [number, number][];
  styles: [number[], number[]];
  labels: { numeral: number; nativeFit: [number,number,number,number]; nativeCrop: Box }[];
  sampleWeights: [Tap[][], Tap[][]];
}

function typefaceAvailable(context: CanvasRenderingContext2D, font: string, size: number) {
  const sample = '1W6imM250';
  const widths = ['serif', 'monospace'].map(fallback => {
    context.font = `italic ${size}px "${font}", ${fallback}`;
    return context.measureText(sample).width;
  });
  return widths[0] === widths[1];
}

function nativeFontStencil(numeral: number, font: string, sampleSize: number) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = sampleSize * 2;
  const context = canvas.getContext('2d');
  if (!context) throw Error('Numeral canvas unavailable');
  if (!typefaceAvailable(context, font, sampleSize)) throw Error('Numeral typeface unavailable');
  context.font = `italic ${sampleSize}px "${font}"`;
  context.fillText(String(numeral), sampleSize / 4, sampleSize * 1.4);
  const rgba = context.getImageData(0, 0, canvas.width, canvas.height).data;
  let left = canvas.width, top = canvas.height, right = 0, bottom = 0;
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      if (!rgba[4*(y*canvas.width+x)+3]) continue;
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x + 1);
      bottom = Math.max(bottom, y + 1);
    }
  }
  const width = right - left, height = bottom - top;
  if (width <= 0 || height <= 0) throw Error('Numeral font returned no ink');
  const alpha = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++)
      alpha[y * width + x] = rgba[4 * ((y+top) * canvas.width+x+left)+3]!;
  }
  return { alpha, width, height };
}

function bilinear(raster: ReturnType<typeof nativeFontStencil>, x: number, y: number) {
  const left = Math.floor(x), top = Math.floor(y);
  const sx = x-left, sy = y-top;
  const at = (xx: number, yy: number) =>
    xx < 0 || xx >= raster.width || yy < 0 || yy >= raster.height ? 0 : raster.alpha[yy*raster.width+xx]!;
  return (1-sy) * ((1-sx)*at(left, top) + sx*at(left+1, top))
    + sy * ((1-sx)*at(left, top+1) + sx*at(left+1, top+1));
}

/** Generate typographic label coverage without reading the reference image. */
export function ecompNativeLabelAlpha(profile: NativeLabelProfile) {
  const [w,h] = profile.frame;
  if (![w,h].every(size => Number.isSafeInteger(size) && size >= 1 && size <= 512)
      || !Number.isSafeInteger(profile.fontSampleSize) || profile.fontSampleSize < 1 || profile.fontSampleSize > 512
      || !Array.isArray(profile.sampleWeights) || profile.sampleWeights.length !== 2 || profile.sampleWeights[0]?.length !== w
      || profile.sampleWeights[1]?.length !== h || !Array.isArray(profile.labels) || profile.labels.length !== 5
      || profile.sampleWeights.some(axis => axis.some(row => !Array.isArray(row) || row.length > 16
        || row.some(tap => !Array.isArray(tap) || tap.length !== 2 || !Number.isSafeInteger(tap[0]) || tap[0] < 0
          || !Number.isFinite(tap[1]) || tap[1] < 0 || tap[1] > 1)))
      || !Array.isArray(profile.styles) || profile.styles.length !== 2
      || profile.styles.some(axis => axis.length === 0 || axis.length > 8
        || !axis.every(sample => Number.isFinite(sample) && sample >= 0 && sample <= 1)))
    throw Error('Invalid numeral sampling profile');
  const alpha = new Uint8ClampedArray(w*h);
  const [sampleX, sampleY] = profile.sampleWeights;
  const [subX,subY] = profile.styles;
  const fontInkSizes: [number,number][] = [];
  for (const [number, label] of profile.labels.entries()) {
    if (label.numeral !== number + 1 || !Array.isArray(label.nativeFit) || label.nativeFit.length !== 4
        || !label.nativeFit.every(Number.isFinite)
        || !Array.isArray(label.nativeCrop) || label.nativeCrop.length !== 4
        || label.nativeFit[2] <= 0 || label.nativeFit[3] <= 0)
      throw Error('Invalid native numeral geometry');
    const [ox,oy,nativeW,nativeH] = label.nativeFit;
    const [left,top,right,bottom] = label.nativeCrop;
    const sourceW = right-left, sourceH = bottom-top;
    if (![left,top,right,bottom].every(value => Number.isSafeInteger(value) && value >= 0)
        || sourceW <= 0 || sourceW > 512 || sourceH <= 0 || sourceH > 512) throw Error('Invalid native numeral crop');
    const shape = nativeFontStencil(label.numeral, profile.font, profile.fontSampleSize);
    fontInkSizes.push([shape.width, shape.height]);
    const inks = new Float64Array(sourceW*sourceH);
    for (let y = top; y < bottom; y++) {
      for (let x = left; x < right; x++) {
        let value = 0;
        for (const sy of subY)
          for (const sx of subX)
            value += bilinear(shape,(x+sx-ox)*shape.width/nativeW-.5,(y+sy-oy)*shape.height/nativeH-.5);
        inks[(y-top)*sourceW+x-left] = value/(subX.length*subY.length);
      }
    }
    const domainX = sampleX.map(axis => axis.filter(([column]) => column >= left && column < right));
    const domainY = sampleY.map(axis => axis.filter(([row]) => row >= top && row < bottom));
    let projected = false;
    for (let y=0; y<h; y++) {
      const vertical = domainY[y]!;
      if (!vertical.length) continue;
      for (let x=0; x<w; x++) {
        let value = 0;
        for (const [row,wy] of vertical)
          for (const [column,wx] of domainX[x]!)
            value += inks[(row-top)*sourceW+column-left]! * wx * wy;
        const index = y*w+x;
        projected ||= value > 1;
        alpha[index] = Math.max(alpha[index]!, value);
      }
    }
    if (!projected) throw Error('Native numeral sampling has no footprint');
  }
  return { alpha, fontInkSizes };
}
