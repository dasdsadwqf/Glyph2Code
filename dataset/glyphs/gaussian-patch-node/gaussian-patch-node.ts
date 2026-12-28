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
    throw new Error('画布宽高必须为 0 到 4096 的有效尺寸');
  }

  let display: Display;
  let classification: Classification | null = null;
  let probability: number | null = null;
  let sweep: number | null;
  if (inputKind === 'record') {
    classification = data.record.classification;
    probability = data.record.patchProbability;
    if (!Object.hasOwn(palettes, classification)) throw new Error('未识别的临界点类型');
    if (probability !== null && (!Number.isFinite(probability) || probability < 0 || probability > 1)) {
      throw new Error('斑块概率必须在 0 到 1 之间');
    }
    const unit = Math.min(...frame);
    sweep = probability === null ? null : probability * 360;
    display = { center: [frame[0] / 2, frame[1] / 2], outerRadius: unit * .34, coreRadius: unit * .15,
      haloRadius: unit * .47, haloBlackThrough: .72, observedSector: [180 - (sweep ?? 0), 180],
      palette: palettes[classification], guideLines: [] };
  } else if (inputKind === 'display-proxy') {
    if (data.record !== null) throw new Error('出版图观测值不能作为原数据');
    display = data.display;
    const [start, end] = display.observedSector;
    sweep = end - start;
    if (!Number.isFinite(sweep) || start < -360 || end > 360 || sweep < 0 || sweep > 360) {
      throw new Error('观察扇区的角度无效');
    }
    const { center, coreRadius, outerRadius, haloRadius, haloBlackThrough, palette, guideLines } = display;
    if (center.length !== 2 || center.some(v => !Number.isFinite(v)) ||
        ![coreRadius, outerRadius, haloRadius, haloBlackThrough].every(Number.isFinite) ||
        coreRadius <= 0 || coreRadius >= outerRadius || outerRadius >= haloRadius ||
        haloBlackThrough < 0 || haloBlackThrough > 1) throw new Error('出版图节点圆与光晕尺寸无效');
    if ([palette.base, palette.probability, palette.core].some(v => !/^#[\da-f]{6}$/i.test(v))) {
      throw new Error('出版图节点色值无效');
    }
    if (guideLines.some(({ from, to, strokeWidth }) =>
      from.length !== 2 || to.length !== 2 || ![...from, ...to, strokeWidth].every(Number.isFinite) || strokeWidth <= 0)) {
      throw new Error('出版图指注线坐标无效');
    }
  } else {
    throw new Error('未识别的输入方式');
  }

  return { ...display, frame, inputKind, classification, probability, sweep, fullProbability: sweep === 360,
    sector: sweep && sweep < 360 ? annularPath(...display.center, display.outerRadius, 0, ...display.observedSector) : '' };
}
