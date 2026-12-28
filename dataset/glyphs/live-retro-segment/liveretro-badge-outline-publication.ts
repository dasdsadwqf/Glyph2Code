import type { LiveRetroInput } from './live-retro-segment.ts';
import { planMscPublicationSampling, sampleMscPublicationRgba } from '../_shared/msc-publication-sampling.ts';

type Point = readonly [number, number];
export type LiveRetroBadgeOutlineSource = Extract<LiveRetroInput, { inputKind: 'display-proxy' }>;
export type LiveRetroBadgeOutlineRect = Readonly<{x: number; y: number; width: number; height: number; fill: string}>;

export const LIVE_RETRO_BADGE_SOURCE_KEY = '7a6e2613fd71-p006-05dc088318:1';

// PDF Fig. 4A, p. 6, opaque badge on embedded image xref 358. The inner
// and outer rails are fit jointly in native coordinates before any comparison
// with Gallery. Layout and backdrop come from the frozen display record.
const frame = [204, 205] as const;
const nativeFigureSize = [2033, 483] as const;
const nativeToFixedFrame = [0.41871999580169394, 0, 0, 0.4187200005256858, -40.37199401855469, 4.5302734375] as const;
const bounds = [158, 165, 199, 205] as const;
const badgeCenter: Point = [523.4818688884476, 433.47866957542533];
const badgeInner = 39.45635551337148;
const badgeOuter = 43.443203050998065;
const badgePigment = [44, 61, 75];
const radarCenter: Point = [338.8, 241.5];
const radarGuideRadii = [166.5, 190, 214];
const nStrips = 32;

function diskCoverage(x: number, y: number, center: Point, radius: number) {
  const [cx, cy] = center;
  const dx = Math.abs(x + .5 - cx), dy = Math.abs(y + .5 - cy);
  const nearestX = Math.max(0, dx - .5), nearestY = Math.max(0, dy - .5);
  const square = radius * radius;
  if (nearestX ** 2 + nearestY ** 2 >= square) return 0;
  if ((dx + .5) ** 2 + (dy + .5) ** 2 <= square) return 1;
  let total = 0;
  for (let row = 0; row < nStrips; row++) {
    const offset = y + (row + .5) / nStrips - cy;
    const chord = Math.sqrt(Math.max(0, square - offset * offset));
    total += Math.max(0, Math.min(x + 1, cx + chord) - Math.max(x, cx - chord));
  }
  return total / nStrips;
}

function backdrop(x: number, y: number) {
  let gray = 255 - 19 * diskCoverage(x, y, radarCenter, 237.3);
  for (const radius of radarGuideRadii) {
    const coverage = diskCoverage(x, y, radarCenter, radius + 3.25) - diskCoverage(x, y, radarCenter, radius - 3.25);
    gray = gray * (1 - coverage) + 220 * coverage;
  }
  return Math.round(gray);
}

function sampleOutline(): readonly LiveRetroBadgeOutlineRect[] {
  const [left, top, right, bottom] = bounds;
  const width = right - left;
  const plan = planMscPublicationSampling({
    nativeFigureSize,
    nativeFigureToPage4x: nativeToFixedFrame,
    fixedFramePage4xBounds: bounds,
  }, [0, 0, width, bottom - top]);
  const [l, t, r, b] = plan.nativePatch;
  const rgba = new Uint8ClampedArray(4 * (r - l) * (b - t));
  let k = 0;
  for (let y = t; y < b; y++) {
    for (let x = l; x < r; x++) {
      const inner = diskCoverage(x, y, badgeCenter, badgeInner);
      const outer = diskCoverage(x, y, badgeCenter, badgeOuter);
      const gray = backdrop(x, y);
      for (const ink of badgePigment) {
        rgba[k++] = Math.round(255 * inner + ink * (outer - inner) + gray * (1 - outer));
      }
      rgba[k++] = 255;
    }
  }
  const sampled = sampleMscPublicationRgba(plan, rgba);
  const [sx, , , sy, tx, ty] = nativeToFixedFrame;
  const [cx, cy] = badgeCenter;
  const rects: LiveRetroBadgeOutlineRect[] = [];
  for (let y = top; y < bottom; y++) {
    const row: Array<{x: number; y: number; width: number; height: number; fill: string}> = [];
    for (let x = left; x < right; x++) {
      const distance = Math.hypot((x + .5 - tx) / sx - cx, (y + .5 - ty) / sy - cy);
      // Four native pixels cover the downsampling kernel's support at both
      // rails. Preserve the original vector letter and the remaining chart.
      if (distance < badgeInner - 4 || distance > badgeOuter + 4) continue;
      const pixel = 4 * ((y - top) * width + x - left);
      const rgb = (sampled[pixel] << 16) | (sampled[pixel + 1] << 8) | sampled[pixel + 2];
      const fill = '#' + rgb.toString(16).padStart(6, '0');
      const previous = row.at(-1);
      if (previous?.fill === fill && previous.x + previous.width === x) previous.width++;
      else row.push({x, y, width: 1, height: 1, fill});
    }
    rects.push(...row.map(rect => Object.freeze(rect)));
  }
  return Object.freeze(rects);
}

function sameTuple(actual: readonly number[], expected: readonly number[]) {
  return Array.isArray(actual) && actual.length === expected.length && expected.every((n, i) => n === actual[i]);
}

function matchesFrame(data: LiveRetroInput | null | undefined): data is LiveRetroBadgeOutlineSource {
  return data?.inputKind === 'display-proxy' && data.sourceKey === LIVE_RETRO_BADGE_SOURCE_KEY && data.variant === 'A' &&
    sameTuple(data.frame, frame) && sameTuple(data.nativeToFrame, nativeToFixedFrame);
}

function orderedDisplay(data: LiveRetroBadgeOutlineSource) {
  return JSON.stringify(data, (_key, item: unknown) => item && typeof item === 'object' && !Array.isArray(item)
    ? Object.fromEntries(Object.keys(item).sort().map(k => [k, (item as Record<string, unknown>)[k]])) : item);
}

let cached: readonly LiveRetroBadgeOutlineRect[] | undefined;

/** publicationSource is the verified inventory attachment, independent of editable data. */
export function liveRetroBadgeOutlinePublication(
  data: LiveRetroInput,
  publicationSource?: LiveRetroBadgeOutlineSource | null,
): readonly LiveRetroBadgeOutlineRect[] | null {
  if (!matchesFrame(data) || !matchesFrame(publicationSource)) return null;
  if (orderedDisplay(data) !== orderedDisplay(publicationSource)) return null;
  cached ??= sampleOutline();
  return cached;
}
