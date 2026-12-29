import type { GlyphboardData } from '../_shared/glyphboard.ts';

type Pair = readonly [number, number];
type Bounds = readonly [number, number, number, number];

export interface GlyphboardPrintPublicationRegistration {
  readonly sourceKey: string;
  readonly nativeImageSize: Pair;
  readonly imagePdfBoxPt: Bounds;
  readonly fixedPageBounds: Bounds;
  readonly xref: number;
  readonly registeredSource: Omit<GlyphboardData, 'sourceEvidence'>;
}

const sourceKey = '31a51f3fa56f-p002-bee001784c:8';
const imageBox: Bounds = [332.6579895019531, 49.4998779296875, 532.963623046875, 127.531982421875];
const nativeSize: Pair = [575, 224];
const frameSize: Pair = [137, 149];
const pageBounds: Bounds = [2005, 357, 2142, 506];
const precision = 1 << 14;

function equal(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const entries = Object.entries(a);
  const rows = b as Record<string, unknown>;
  return entries.length === Object.keys(b).length && entries.every(([key,value]) =>
    Object.hasOwn(rows, key) && equal(value, rows[key]));
}

export function glyphboardPrintPlan(data: GlyphboardData, registration: GlyphboardPrintPublicationRegistration) {
  if (registration?.sourceKey !== sourceKey || registration.xref !== 81 ||
      !equal(registration.nativeImageSize, nativeSize) || !equal(registration.imagePdfBoxPt, imageBox) ||
      !equal(registration.fixedPageBounds, pageBounds) || data?.inputKind !== 'display-proxy' || data.mode !== 'star' ||
      data.sourceEvidence?.n !== 8 || !equal(data.frame, frameSize)) return null;
  const { sourceEvidence: _, ...geometryAndStyle } = data;
  if (!equal(geometryAndStyle, registration.registeredSource)) return null;
  const [left, top, right, bottom] = imageBox.map(value => value * 4) as unknown as Bounds;
  const grid: Bounds = [Math.floor(left), Math.floor(top), Math.ceil(right), Math.ceil(bottom)];
  const pageIntersection: Bounds = [pageBounds[0],pageBounds[1],Math.min(pageBounds[2],grid[2]),Math.min(pageBounds[3],grid[3])];
  const nativeViewBox: Bounds = [left - pageBounds[0], top - pageBounds[1], right - left, bottom - top];
  return { nativeSize, frameSize, pageBounds, grid, pageIntersection, nativeViewBox };
}

type Plan = NonNullable<ReturnType<typeof glyphboardPrintPlan>>;

function axisCoordinates(first: number, stop: number, low: number, high: number, size: number) {
  const step = precision * size / (high - low);
  return Array.from({length: stop-first}, (_, k) => {
    const coordinate = Math.trunc(step/2) - precision/2 + (first + k - low) * Math.trunc(step);
    const index = Math.floor(coordinate / precision);
    const clip = (i: number) => Math.min(size - 1, Math.max(0, i));
    return [clip(index), clip(index + 1), coordinate - index * precision] as const;
  });
}

function mix(a: number, b: number, weight: number) {
  return a + Math.floor((b - a) * weight / precision);
}

// The same 14-bit PDF affine weights verified on ForVizor. Here the fixed review
// frame extends beyond the printed image, so those pixels retain paper white.
export function sampleGlyphboardPrintRgb(plan: Plan, native: Uint8ClampedArray) {
  const [nw,nh] = plan.nativeSize;
  if (native.length !== nw * nh * 4) throw new TypeError('Glyphboard native pixel size mismatch.');
  const [width,height] = plan.frameSize;
  const [x0,y0,x1,y1] = plan.pageIntersection;
  const [left,top,right,bottom] = plan.grid;
  const xs = axisCoordinates(x0,x1,left,right,nw);
  const ys = axisCoordinates(y0,y1,top,bottom,nh);
  const output = new Uint8ClampedArray(width * height * 4).fill(255);
  for (const [j,[v0,v1,fy]] of ys.entries()) {
    for (const [i,[u0,u1,fx]] of xs.entries()) {
      const p00 = (v0*nw + u0)*4, p01 = (v0*nw + u1)*4;
      const p10 = (v1*nw + u0)*4, p11 = (v1*nw + u1)*4;
      const out = (j*width + i)*4;
      for (let c=0; c<3; ++c) {
        const a = mix(native[p00+c]!,native[p01+c]!,fx);
        const b = mix(native[p10+c]!,native[p11+c]!,fx);
        output[out+c] = mix(a,b,fy);
      }
    }
  }
  return output;
}
