import { planSbssKernelImageSampling, sampleSbssKernelGray } from '../_shared/sbss-kernel-publication-sampling.ts';
import { slInterpreterGeometry, type SlInterpreterInput } from './sl-interpreter.ts';

const sourceFrames = {
  '7d835d56fd7d-p006-2e04bd3c62:2': [2036, 302, 2136, 423],
  '7d835d56fd7d-p006-2e04bd3c62:3': [2102, 428, 2212, 548],
} as const;
// Original image xref 330 and separate SMask xref 343 share this PDF placement.
const nativeToPage4x = [0.6716799822371731, 0, 0, 0.6716799458498677, 1230.47998046875, 299.873046875] as const;
const nativeImageSize = [1491, 378] as const;
const sourceSamplesPerAxis = 8;
const sourceSamples = sourceSamplesPerAxis ** 2;

type Rgb = readonly [number, number, number];
type RankGeometry = Extract<ReturnType<typeof slInterpreterGeometry>, { state: 'ready'; variant: 'rank' }>;
type SamplingPlan = ReturnType<typeof planSbssKernelImageSampling>;

function rgb(hex: string): Rgb {
  const value = Number.parseInt(hex.slice(1), 16);
  return [value >> 16 & 255, value >> 8 & 255, value & 255];
}

function nativeLayers(geometry: RankGeometry, plan: SamplingPlan, sourceFrame: readonly number[]) {
  const [left, top, right, bottom] = plan.nativePatch;
  const [sx, , , sy, tx, ty] = nativeToPage4x;
  const [cx, cy] = geometry.center;
  const { nodeRadius, outerRadius, sweepDegrees, rimWidth, leaderWidth } = geometry;
  const angle = (sweepDegrees - 90) * Math.PI / 180;
  const ux = Math.cos(angle), uy = Math.sin(angle);
  const colors = [rgb(geometry.sectorFill), rgb(geometry.rimStroke), rgb(geometry.nodeFill), rgb(geometry.leaderStroke)];
  const [r, g, b, alpha] = Array.from({ length: 4 }, () => new Uint8Array((right - left) * (bottom - top)));
  const pad = Math.max(sx, sy) * Math.SQRT2;
  let i = 0;
  for (let row = top; row < bottom; row++) for (let col = left; col < right; col++, i++) {
    const x = col * sx + tx - sourceFrame[0] - cx;
    const y = row * sy + ty - sourceFrame[1] - cy;
    if (Math.hypot(x, y) > outerRadius + leaderWidth / 2 + pad) continue;
    let red = 0, green = 0, blue = 0, covered = 0;
    for (let v = 0; v < sourceSamplesPerAxis; v++) for (let u = 0; u < sourceSamplesPerAxis; u++) {
      const dx = x + (u + .5) * sx / sourceSamplesPerAxis;
      const dy = y + (v + .5) * sy / sourceSamplesPerAxis;
      const rad = Math.hypot(dx, dy);
      const along = dx * ux + dy * uy;
      const across = dy * ux - dx * uy;
      let fill: Rgb | undefined;
      if (along >= nodeRadius && along <= outerRadius && Math.abs(across) <= leaderWidth / 2) fill = colors[3];
      else if (rad < nodeRadius - rimWidth / 2) fill = colors[2];
      else if (rad <= nodeRadius + rimWidth / 2) fill = colors[1];
      else if (rad <= outerRadius && (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360 <= sweepDegrees) fill = colors[0];
      if (!fill) continue;
      red += fill[0]; green += fill[1]; blue += fill[2]; covered++;
    }
    if (!covered) continue;
    r[i] = Math.round(red / covered);
    g[i] = Math.round(green / covered);
    b[i] = Math.round(blue / covered);
    alpha[i] = Math.round(covered * 255 / sourceSamples);
  }
  return [r, g, b, alpha] as const;
}

export const slInterpreterPublicationProfile = 'native-rank-rgb-smask-smoothstep-v1';

export function slInterpreterRankPublication(input: SlInterpreterInput, sourceKey: string | undefined) {
  if (input.inputKind !== 'display-proxy' || input.variant !== 'rank' ||
      !sourceKey || !Object.hasOwn(sourceFrames, sourceKey)) return null;
  const frame = sourceFrames[sourceKey as keyof typeof sourceFrames];
  const geometry = slInterpreterGeometry(input);
  if (geometry.state !== 'ready' || geometry.variant !== 'rank') throw Error('Rank source geometry is unavailable');
  const [x, y, right, bottom] = frame;
  const width = right - x, height = bottom - y;
  if (geometry.frame[0] !== width || geometry.frame[1] !== height) throw Error('Rank source frame differs from its registration');
  const plan = planSbssKernelImageSampling({ sourceKey, nativeImageSize, nativeToPage4x, fixedPage4xBounds: frame });
  const [r, g, b, a] = nativeLayers(geometry, plan, frame).map(channel => sampleSbssKernelGray(plan, channel));
  const rgba = new Uint8ClampedArray(width * height * 4).fill(255);
  for (let i = 0; i < a.length; i++) {
    // Filter the original RGB image and its independent alpha first, then composite on paper white.
    rgba[4 * i] = 255 - a[i] + Math.floor(r[i] * (a[i] + 1) / 256);
    rgba[4 * i + 1] = 255 - a[i] + Math.floor(g[i] * (a[i] + 1) / 256);
    rgba[4 * i + 2] = 255 - a[i] + Math.floor(b[i] * (a[i] + 1) / 256);
  }
  return { width, height, rgba };
}
