import type { EnsembleCorrelationData, EnsemblePublicationAppearance } from './ensemble-correlation.ts';

type Pair = readonly [number, number];
type Rgb = readonly [number, number, number];
type CardRect = readonly [number, number, number, number];

export type EnsembleSourceGuides = {
  intervals: readonly (Pair | null)[];
} & ({
  projection?: undefined;
  params: readonly [phase: number, extent: number, curvature: number, sigma: number, redDepth: number];
} | {
  projection: 'angular';
  params: readonly [phase: number, radius: number, aperture: number, angle: number, sigma: number, redDepth: number];
});

export interface EnsembleDiagonalAppearance extends EnsemblePublicationAppearance {
  cardRect?: CardRect;
  sourceGuides?: EnsembleSourceGuides;
}

export type EnsembleDiagonalInput = Omit<EnsembleCorrelationData, 'publicationAppearance'> & {
  publicationAppearance?: EnsembleDiagonalAppearance;
};

interface GuideStrip {
  y: number;
  guideIndex: number;
  rgb: Rgb;
}

const guideCount = 20;
const guideTone = 128;
const maxNativeFrame = 512;

function finiteTuple(data: unknown, length: number): data is readonly number[] {
  return Array.isArray(data) && data.length === length && Array.from(data).every(Number.isFinite);
}

function hasDiagonalRanks(data: EnsembleCorrelationData) {
  return Boolean(data.label && finiteTuple(data.left, guideCount) && finiteTuple(data.right, guideCount) &&
    data.left.every(rank => rank === 0) && data.right.every(rank => rank === 0) &&
    Array.isArray(data.matches) && data.matches.length === guideCount &&
    Array.from(data.matches).every((match, i) => finiteTuple(match, 2) && match[0] === i && match[1] === i));
}

function guideCenters(phase: number, extent: number, curvature: number) {
  return Array.from({ length: guideCount }, (_, i) => {
    const position = 2 * i / (guideCount - 1) - 1;
    return phase + extent * position + curvature * position ** 3;
  });
}

function angularGuideCenters(phase: number, radius: number, aperture: number, angle: number) {
  if (radius <= 0 || aperture <= 0 || aperture + Math.abs(angle) >= Math.PI / 2) return [];
  return Array.from({ length: guideCount }, (_, i) =>
    phase + radius * Math.sin(-aperture + 2 * aperture * i / (guideCount - 1) + angle));
}

function roundToNearestEven(value: number) {
  const lower = Math.floor(value);
  const fraction = value - lower;
  return fraction === .5 ? lower + (lower % 2) : Math.round(value);
}

/** Apply native, source-observed appearance only to complete self-comparison rank slots. */
export function ensembleDiagonalDisplay(data: EnsembleDiagonalInput) {
  const { cardRect, sourceGuides } = data.publicationAppearance ?? {};
  if (!cardRect || !sourceGuides || !hasDiagonalRanks(data)) return undefined;
  const { frame, center, diskRadius, diskTone } = data;
  if (!finiteTuple(frame, 2) || frame.some(n => !Number.isInteger(n) || n <= 0 || n > maxNativeFrame) ||
      !finiteTuple(center, 2) || !Number.isFinite(diskRadius) || diskRadius <= 0 || diskRadius > maxNativeFrame ||
      !finiteTuple(diskTone, 3) || diskTone.some(channel => channel < 0 || channel > 255) || diskTone[0]! <= guideTone ||
      !finiteTuple(cardRect, 4) ||
      !Array.isArray(sourceGuides.intervals) || sourceGuides.intervals.length !== guideCount) return undefined;
  const [width, height] = frame;
  const [left, top, right, bottom] = cardRect;
  if (left < 0 || top < 0 || right > width || bottom > height || left >= right || top >= bottom ||
      center[0] < 0 || center[1] < 0 || center[0] > width || center[1] > height) return undefined;
  const angular = sourceGuides.projection === 'angular';
  if ((!angular && sourceGuides.projection !== undefined) || !finiteTuple(sourceGuides.params, angular ? 6 : 5)) return undefined;
  const params = sourceGuides.params;
  const sigma = params[params.length - 2]!;
  const redDepth = params[params.length - 1]!;
  if (sigma <= 0 || sigma > height || redDepth <= 0 || redDepth > diskTone[0]! - guideTone) return undefined;
  const intervals = sourceGuides.intervals;
  for (const bounds of intervals) {
    if (bounds === null) continue;
    if (!finiteTuple(bounds, 2) || bounds[0]! < -height || bounds[1]! > height || bounds[0]! >= bounds[1]!) return undefined;
  }
  const [phase, extent, curvature] = params;
  const centers = angular ? angularGuideCenters(phase, extent, curvature, sourceGuides.params[3])
    : guideCenters(phase, extent, curvature);
  if (centers.length !== guideCount ||
      centers.some((position, i) => Math.abs(position) > height || (i > 0 && position <= centers[i - 1]!))) return undefined;
  const strips: GuideStrip[] = [];
  const [red, green, blue] = diskTone;
  const pigmentRange = red - guideTone;
  // The Glass figure has a lighter disk and a six-level print tolerance.
  const clearTolerance = angular ? 6 : 0;
  const minimumInk = Math.min(clearTolerance + 1, pigmentRange);
  for (let row = 0; row < height; row++) {
    const y = row - center[1];
    const pixelCenter = y + .5;
    let index = 0;
    let distance = Math.abs(pixelCenter - centers[0]!);
    for (let next = 1; next < guideCount; next++) {
      const candidate = Math.abs(pixelCenter - centers[next]!);
      if (candidate >= distance) continue;
      distance = candidate;
      index = next;
    }
    const bounds = intervals[index];
    const gaussian = redDepth * Math.exp(-.5 * (distance / sigma) ** 2);
    const loss = bounds ? (pixelCenter >= bounds[0] && pixelCenter < bounds[1]
      ? Math.max(gaussian, minimumInk) : Math.min(gaussian, clearTolerance)) : gaussian;
    const alpha = loss / pigmentRange;
    const channel = (base: number) => roundToNearestEven(base + (guideTone - base) * alpha);
    const rgb: Rgb = [channel(red), channel(green), channel(blue)];
    if (rgb[0] !== red || rgb[1] !== green || rgb[2] !== blue) strips.push({ y, guideIndex: index, rgb });
  }
  return { cardRect, strips };
}
