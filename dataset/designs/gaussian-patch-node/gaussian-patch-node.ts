import { annularPath } from '../_shared/smartadp.ts';

type Point = readonly [number, number];
type Palette = { base: string; probability: string; core: string };
type Guide = { from: Point; to: Point; strokeWidth: number };

const palettes = {
  maximum: { base: '#741d20', probability: '#ec3c3e', core: '#ae292d' },
  minimum: { base: '#173568', probability: '#4288ec', core: '#2857a4' },
  saddle: { base: '#735a17', probability: '#f3c742', core: '#ad8c29' },
  'boundary-saddle': { base: '#214e2d', probability: '#59bc72', core: '#368a4e' },
} satisfies Record<string, Palette>;

type Classification = keyof typeof palettes;

type Display = {
  center: Point;
  outerRadius: number;
  coreRadius: number;
  haloRadius: number;
  haloBlackThrough: number;
  observedSector: Point;
  palette: Palette;
  guideLines: readonly Guide[];
};

export type GaussianPatchNodeInput = { frame: Point } & (
  | { inputKind: 'record'; record: { classification: Classification; patchProbability: number | null } }
  | { inputKind: 'display-proxy'; record: null; display: Display }
);

export function gaussianPatchNodeGeometry(data: GaussianPatchNodeInput) {
  const { frame, inputKind } = data;
  if (frame.length !== 2 || frame.some(size => !Number.isFinite(size) || size <= 0 || size > 4096)) {
    throw new Error('Canvas dimensions must be valid and between 0 and 4096');
  }

  let display: Display;
  let classification: Classification | null = null;
  let probability: number | null = null;
  let sweep: number | null;
  if (inputKind === 'record') {
    classification = data.record.classification;
    probability = data.record.patchProbability;
    if (!Object.hasOwn(palettes, classification)) throw new Error('Unrecognized critical point type');
    if (probability !== null && (!Number.isFinite(probability) || probability < 0 || probability > 1)) {
      throw new Error('Patch probability must lie between 0 and 1');
    }
    const unit = Math.min(...frame);
    sweep = probability === null ? null : probability * 360;
    display = { center: [frame[0] / 2, frame[1] / 2], outerRadius: unit * .34, coreRadius: unit * .15,
      haloRadius: unit * .47, haloBlackThrough: .72, observedSector: [180 - (sweep ?? 0), 180],
      palette: palettes[classification], guideLines: [] };
  } else if (inputKind === 'display-proxy') {
    if (data.record !== null) throw new Error('Source observations cannot replace raw data');
    display = data.display;
    const [start, end] = display.observedSector;
    sweep = end - start;
    if (!Number.isFinite(sweep) || start < -360 || end > 360 || sweep < 0 || sweep > 360) {
      throw new Error('Invalid observation sector angle');
    }
    const { center, coreRadius, outerRadius, haloRadius, haloBlackThrough, palette, guideLines } = display;
    if (center.length !== 2 || center.some(v => !Number.isFinite(v)) ||
        ![coreRadius, outerRadius, haloRadius, haloBlackThrough].every(Number.isFinite) ||
        coreRadius <= 0 || coreRadius >= outerRadius || outerRadius >= haloRadius ||
        haloBlackThrough < 0 || haloBlackThrough > 1) throw new Error('Invalid source node circle or halo size');
    if ([palette.base, palette.probability, palette.core].some(v => !/^#[\da-f]{6}$/i.test(v))) {
      throw new Error('Invalid source node color');
    }
    if (guideLines.some(({ from, to, strokeWidth }) =>
      from.length !== 2 || to.length !== 2 || ![...from, ...to, strokeWidth].every(Number.isFinite) || strokeWidth <= 0)) {
      throw new Error('Invalid source leader coordinates');
    }
  } else {
    throw new Error('Unrecognized input mode');
  }

  return { ...display, frame, inputKind, classification, probability, sweep, fullProbability: sweep === 360,
    sector: sweep && sweep < 360 ? annularPath(...display.center, display.outerRadius, 0, ...display.observedSector) : '' };
}
