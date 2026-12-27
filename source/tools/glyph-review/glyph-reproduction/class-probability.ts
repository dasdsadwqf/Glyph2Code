type Pair = [number, number];
export type ProbabilityClass = 'positive' | 'negative';

interface ProbabilityMarkerStyle {
  radius: number;
  lineWidth: number;
}

export interface ClassProbabilityDisplay {
  frame: Pair;
  center: Pair;
  predictedClass: ProbabilityClass;
  span: number;
}

export interface ClassProbabilityRecord {
  predictedClass: ProbabilityClass;
  probability: number | null;
  scale: { spanAtCertain: number; spanAtUncertain: number };
}

export type ClassProbabilityData = {
  style: ProbabilityMarkerStyle;
  inputKind: 'display-proxy';
  display: ClassProbabilityDisplay;
  record?: never;
} | {
  style: ProbabilityMarkerStyle;
  inputKind: 'record';
  record: ClassProbabilityRecord;
  display?: never;
};

const palette = {
  positive: { dotColor: '#ed9c82', lineColor: '#e3977f' },
  negative: { dotColor: '#84bbd2', lineColor: '#84b5cb' },
} as const;

const bounded = (v: unknown, min = 0, max = 4096): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
const vector = (v: unknown): v is Pair => Array.isArray(v) && v.length === 2 && v.every(n => bounded(n));
const classValue = (value: unknown): value is ProbabilityClass => value === 'positive' || value === 'negative';

export function classProbabilityGeometry(data: ClassProbabilityData) {
  const style = data?.style;
  if (!style || !bounded(style.radius,.25,128) || !bounded(style.lineWidth,.1,style.radius*2)) {
    throw new Error('圆半径和线宽须有效，线宽不能超过圆的直径。');
  }
  const { radius, lineWidth } = style;
  if (data.inputKind === 'display-proxy') {
    const d = data.display;
    if (!d || !classValue(d.predictedClass) || !vector(d.frame) || !d.frame.every(n=>n>0) ||
        !vector(d.center) || !bounded(d.span) ||
        d.center[0]-radius<0 || d.center[0]+radius>d.frame[0] ||
        d.center[1]-Math.max(radius,d.span/2)<0 || d.center[1]+Math.max(radius,d.span/2)>d.frame[1]) {
      throw new Error('已观察标记须完整位于固定窗口内。');
    }
    return {
      state: 'published-display' as const, probability: null, predictedClass: d.predictedClass,
      center: d.center, span: d.span, radius, lineWidth,
      viewBox: [0,0,...d.frame] as [number,number,number,number], ...palette[d.predictedClass],
    };
  }
  if (data.inputKind !== 'record') throw new Error('请选择已观察标记或新预测。');
  const r = data.record;
  const s = r?.scale;
  if (!r || !classValue(r.predictedClass) || (r.probability !== null && !bounded(r.probability,.5,1)) ||
      !s || !bounded(s.spanAtCertain) || !bounded(s.spanAtUncertain) || s.spanAtUncertain<=s.spanAtCertain) {
    throw new Error('新预测需明确正负类、[0.50,1.00] 内的分类概率或未知，以及递增的长度尺度。');
  }
  const span = r.probability === null ? null :
    s.spanAtCertain + (s.spanAtUncertain-s.spanAtCertain) * 2 * (1-r.probability);
  const x = Math.ceil(radius + 3), y = Math.ceil(Math.max(radius,(span ?? 0)/2) + 3);
  return {
    state: span === null ? 'probability-unknown' as const : 'probability-known' as const,
    probability: r.probability, predictedClass: r.predictedClass, center: [0,0] as Pair,
    span, radius, lineWidth, viewBox: [-x,-y,2*x,2*y] as [number,number,number,number],
    ...palette[r.predictedClass],
  };
}

export function classProbabilityFromRecord(base: ClassProbabilityData, record: ClassProbabilityRecord): ClassProbabilityData {
  const data: ClassProbabilityData = { inputKind:'record', style:{...base.style}, record:structuredClone(record) };
  classProbabilityGeometry(data);
  return data;
}
