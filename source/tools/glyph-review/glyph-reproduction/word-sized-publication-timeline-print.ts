import { wordSizedPublicationTimelineGeometry, type WordSizedPublicationTimelineData } from './word-sized-publication-timeline.ts';

type Point = readonly [number, number];
type Bounds = readonly [number, number, number, number];
type RGB = readonly [number, number, number];

export interface TimelinePublicationProfile {
  readonly sourceKey: string;
  readonly nativeSize: Point;
  readonly imageBounds: Bounds;
  readonly nativeBorder: Bounds;
  readonly grayPeriodEdges: readonly Point[];
  readonly firstYearCenter: number;
  readonly yearSpacing: number;
  readonly barWidth: number;
  readonly punctuation: {
    readonly center: Point;
    readonly radii: Point;
    readonly sidePowers: Point;
    readonly rgbPhase: number;
    readonly horizontalSpread: number;
  };
}

export const timelinePublicationProfile = {
  sourceKey: '87b8bbbd192c-p002-18f6bbf599:5',
  nativeSize: [596, 45],
  imageBounds: [-619, 0, 262, 67],
  nativeBorder: [419, 8, 582, 40],
  grayPeriodEdges: [[439, 472], [504, 536], [568, 581]],
  firstYearCenter: 421.7224875,
  yearSpacing: 6.43990385,
  barWidth: 3.4574660633484156,
  punctuation: {
    center: [589.1204058873541, 27.498214974949697],
    radii: [1.4705528300800759, 1.5227230059841736],
    sidePowers: [2.3874719407417446, 2.7431636572695073],
    rgbPhase: 0.3343162246795323,
    horizontalSpread: 0.06566122120946496,
  },
} as const satisfies TimelinePublicationProfile;

const black: RGB = [0, 0, 0];
const gray: RGB = [204, 204, 204];
const fixedUnit = 1 << 14;

function pixelCoverage(pixel: number, start: number, end: number) {
  return Math.max(0, Math.min(pixel + 1, end) - Math.max(pixel, start));
}

function fillRect(image: Uint8ClampedArray, width: number, height: number, bounds: Bounds, rgb: RGB) {
  const [left, top, right, bottom] = bounds;
  for (let row = Math.max(0, Math.floor(top)); row < Math.min(height, Math.ceil(bottom)); row++) {
    const vertical = pixelCoverage(row, top, bottom);
    for (let col = Math.max(0, Math.floor(left)); col < Math.min(width, Math.ceil(right)); col++) {
      const coverage = pixelCoverage(col, left, right) * vertical;
      const at = 4 * (row * width + col);
      for (let channel = 0; channel < 3; channel++) {
        image[at + channel] += coverage * (rgb[channel] - image[at + channel]);
      }
    }
  }
}

function normalCdf(x: number) {
  const z = Math.abs(x);
  if (z > 7) return x > 0 ? 1 : 0;
  const t = 1 / (1 + 0.2316419 * z);
  const upperTail = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) *
    t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return x < 0 ? upperTail : 1 - upperTail;
}

function paintPunctuation(image: Uint8ClampedArray, width: number, height: number,
  source: TimelinePublicationProfile['punctuation']) {
  const { center: [cx, cy], radii: [rx, ry], sidePowers: [ex, ey], rgbPhase, horizontalSpread } = source;
  const samples = 20;
  const margin = rx + rgbPhase + 7 * horizontalSpread;
  for (let y = Math.max(0, Math.floor(cy - ry)); y < Math.min(height, Math.ceil(cy + ry)); y++) {
    for (let x = Math.max(0, Math.floor(cx - margin)); x < Math.min(width, Math.ceil(cx + margin)); x++) {
      const coverage = [0, 0, 0];
      for (let sy = 0; sy < samples; sy++) {
        const verticalDistance = Math.abs(y + (sy + .5) / samples - cy) / ry;
        if (verticalDistance >= 1) continue;
        const side = rx * (1 - verticalDistance ** ey) ** (1 / ex);
        for (let sx = 0; sx < samples; sx++) {
          const at = x + (sx + .5) / samples - cx;
          for (let channel = 0; channel < 3; channel++) {
            const distance = at - (1 - channel) * rgbPhase;
            coverage[channel] += normalCdf((distance + side) / horizontalSpread) -
              normalCdf((distance - side) / horizontalSpread);
          }
        }
      }
      const i = 4 * (y * width + x);
      for (let channel = 0; channel < 3; channel++) image[i + channel] *= 1 - coverage[channel] / samples ** 2;
    }
  }
}

function axis(sourceSize: number, clipStart: number, clipEnd: number, first: number) {
  const step = Math.fround(sourceSize * fixedUnit / (clipEnd - clipStart));
  const toFixed = Math.trunc(Math.fround((first + .5 - clipStart) * step)) - fixedUnit / 2;
  const delta = Math.trunc(step);
  return (coordinate: number) => {
    const value = toFixed + (coordinate - first) * delta;
    const low = Math.floor(value / fixedUnit);
    return { left: Math.max(0, Math.min(sourceSize - 1, low)),
      right: Math.max(0, Math.min(sourceSize - 1, low + 1)), fraction: value - low * fixedUnit };
  };
}

// The PDF enlarges the raster to its integer outer bounds and interpolates through 14-bit fractions.
// Each axis resolves an integer channel before the next axis samples it.
function samplePrint(source: Uint8ClampedArray, sourceSize: Point, frame: Point, imageBounds: Bounds) {
  const [sourceWidth, sourceHeight] = sourceSize;
  const [width, height] = frame;
  const [left, top, right, bottom] = imageBounds;
  const startX = Math.max(0, left), startY = Math.max(0, top);
  const endX = Math.min(width, right), endY = Math.min(height, bottom);
  const horizontal = axis(sourceWidth, left, right, startX), vertical = axis(sourceHeight, top, bottom, startY);
  const output = new Uint8ClampedArray(width * height * 4).fill(255);
  const blend = (a: number, b: number, fraction: number) => a + Math.floor((b - a) * fraction / fixedUnit);
  for (let y = startY; y < endY; y++) {
    const rows = vertical(y);
    for (let x = startX; x < endX; x++) {
      const columns = horizontal(x), offset = 4 * (y * width + x);
      const a = 4 * (rows.left * sourceWidth + columns.left), b = 4 * (rows.left * sourceWidth + columns.right);
      const c = 4 * (rows.right * sourceWidth + columns.left), d = 4 * (rows.right * sourceWidth + columns.right);
      for (let channel = 0; channel < 3; channel++) {
        output[offset + channel] = blend(blend(source[a + channel], source[b + channel], columns.fraction),
          blend(source[c + channel], source[d + channel], columns.fraction), rows.fraction);
      }
    }
  }
  return output;
}

function sameNumbers(left: readonly number[], right: readonly number[]) {
  return left.length === right.length && left.every((value, i) => value === right[i]);
}

export function timelinePublicationPixels(data: WordSizedPublicationTimelineData, profile: TimelinePublicationProfile) {
  if (data.inputKind !== 'source-example' || data.sourceKey !== profile.sourceKey) return null;
  const view = wordSizedPublicationTimelineGeometry(data);
  const { nativeSize: [w, h], nativeBorder: [l, t, r, b], imageBounds } = profile;
  const [width, height] = view.frame;
  if (!sameNumbers(view.frame, [257, 69]) || !sameNumbers(data.layout.plot, [4.1, 13.8, 223.05, 57.8]) ||
      data.layout.barWidth !== 5.4 || !sameNumbers(data.record.yearDomain, [1992, 2015])) return null;
  if (![w, h, ...profile.nativeBorder, ...imageBounds].every(Number.isSafeInteger) || w <= 0 || h <= 0 ||
      w * h > 40_000 || l < 0 || t < 0 || r > w || b > h || r - l < 2 || b - t < 2 ||
      imageBounds[2] - imageBounds[0] < w || imageBounds[3] - imageBounds[1] < h ||
      !Number.isFinite(profile.firstYearCenter) || !(profile.yearSpacing > profile.barWidth && profile.barWidth > 0)) {
    throw new RangeError('Invalid publication registration.');
  }
  const native = new Uint8ClampedArray(w * h * 4).fill(255);
  for (const [left, right] of profile.grayPeriodEdges) fillRect(native, w, h, [left, t+1, right, b-1], gray);
  const baseline = b - 1, heightRange = b - t - 2;
  for (const { year, count } of view.bars) {
    const center = profile.firstYearCenter + (year - view.firstYear) * profile.yearSpacing;
    const half = profile.barWidth / 2;
    fillRect(native, w, h, [center-half, baseline-count/data.layout.maxCount*heightRange, center+half, baseline], black);
  }
  for (const edge of [[l,t,r,t+1], [l,b-1,r,b], [l,t,l+1,b], [r-1,t,r,b]] as const) {
    fillRect(native, w, h, edge, black);
  }
  paintPunctuation(native, w, h, profile.punctuation);
  const rgba = samplePrint(native, profile.nativeSize, view.frame, imageBounds);
  for (const {top, height: thickness} of view.print!.ruleBands) {
    fillRect(rgba, width, height, [0, top, width, top + thickness], black);
  }
  return { width, height, rgba };
}
