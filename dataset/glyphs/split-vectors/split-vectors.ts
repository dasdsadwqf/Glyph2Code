type Pair = [number, number];
type Rect = [number, number, number, number];

export type SplitVectorsReading =
  | { kind: 'magnitude'; magnitude: number | null; direction: Pair | null }
  | { kind: 'scientific'; coefficient: number; exponent: number; direction: Pair | null };

export interface SplitVectorsStyle {
  exponentUnit: number;
  coefficientUnit: number;
  outerRadius: number;
  innerRadius: number;
  outerBaseDepth: number;
  outerTipDepth: number;
  innerBaseDepth: number;
  innerTipDepth: number;
}

export interface SplitVectorsSourcePresentation {
  frame: Pair;
  base: Pair;
  position: Pair;
  scale: Pair;
  guides: [number, number, number, number, number][];
  reference: Rect;
  atlasSize: Pair;
}

export interface SplitVectorsData {
  inputKind: 'publication' | 'record';
  reading: SplitVectorsReading;
  style: SplitVectorsStyle;
  sourcePresentation?: SplitVectorsSourcePresentation;
}

const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const pair = (value: unknown): value is Pair => Array.isArray(value) && value.length === 2 && value.every(finite);
const positivePair = (value: unknown): value is Pair => pair(value) && value.every(part => part > 0);

function splitTerms(reading: SplitVectorsReading) {
  if (reading?.kind === 'scientific') {
    const { coefficient, exponent } = reading;
    if (!finite(coefficient) || coefficient < 1 || coefficient >= 10 ||
        !Number.isInteger(exponent) || Math.abs(exponent) > 999) {
      throw new Error('尾数须在 [1,10)，指数须为 −999 至 999 的整数。');
    }
    return { state: 'defined' as const, terms: [coefficient, exponent] as Pair };
  }
  if (reading?.kind !== 'magnitude') throw new Error('请提供量值或科学计数法的两项。');
  const { magnitude } = reading;
  if (magnitude === null) return { state: 'unknown' as const, terms: null };
  if (!finite(magnitude) || magnitude < 0) throw new Error('向量量值须为有限非负数或未知。');
  if (magnitude === 0) return { state: 'zero' as const, terms: null };
  const [coefficient, exponent] = magnitude.toExponential().split('e').map(Number);
  return { state: 'defined' as const, terms: [coefficient, exponent] as Pair };
}

function angleOf(direction: Pair | null, isDefined: boolean) {
  if (direction === null) return null;
  if (!pair(direction)) throw new Error('方向须为有限二维向量或未知。');
  const [x, y] = direction;
  if (x === 0 && y === 0) {
    if (isDefined) throw new Error('非零量值的方向向量不能为零。');
    return null;
  }
  return Math.atan2(y, x) * 180 / Math.PI;
}

function tube(units: number, unit: number, radius: number, baseDepth: number, tipDepth: number) {
  const length = units * unit;
  const body = `M0 ${-radius} H${length} A${tipDepth} ${radius} 0 0 1 ${length} ${radius} H0 A${baseDepth} ${radius} 0 0 1 0 ${-radius}Z`;
  const tickStep = Math.max(1, Math.ceil(units / 24));
  const count = units === 0 ? 0 : Math.ceil(units / tickStep) - 1;
  const ticks = Array.from({ length: count }, (_, index) => {
    const tick = (index + 1) * tickStep;
    const x = tick * unit;
    const depth = baseDepth + (tipDepth - baseDepth) * tick / units;
    return { unit: tick, path: `M${x} ${-radius}A${depth} ${radius} 0 0 0 ${x} ${radius}` };
  });
  return { body, length, radius, baseDepth, tipDepth, ticks };
}

function recordFrame(tip: number, radius: number, back: number, angle: number): Rect {
  const radians = angle * Math.PI / 180;
  const cos = Math.cos(radians), sin = Math.sin(radians);
  const corners: Pair[] = [[-back, -radius], [tip, -radius], [tip, radius], [-back, radius]];
  const projected = corners.map(([x, y]) => [x * cos - y * sin, x * sin + y * cos]);
  const xx = projected.map(point => point[0]), yy = projected.map(point => point[1]);
  const left = Math.floor(Math.min(...xx)) - 8, top = Math.floor(Math.min(...yy)) - 8;
  return [left, top, Math.ceil(Math.max(...xx)) + 8 - left, Math.ceil(Math.max(...yy)) + 8 - top];
}

export function splitVectorsGeometry(data: SplitVectorsData) {
  const style = data?.style;
  if (!style || !['publication','record'].includes(data.inputKind) ||
      ![style.exponentUnit, style.coefficientUnit, style.outerRadius, style.innerRadius,
        style.outerBaseDepth, style.outerTipDepth, style.innerBaseDepth, style.innerTipDepth]
        .every(value => finite(value) && value > 0 && value <= 4096) ||
      style.innerRadius >= style.outerRadius) {
    throw new Error('请输入正数尺度及较细的内管半径。');
  }
  const source = data.inputKind === 'publication' ? data.sourcePresentation : undefined;
  if (data.inputKind === 'publication' && (!source || !positivePair(source.frame) ||
      !pair(source.base) || !pair(source.position) || !positivePair(source.scale) ||
      !Array.isArray(source.guides) || source.guides.some(guide =>
        !Array.isArray(guide) || guide.length !== 5 || !guide.every(finite) || guide[4] <= 0))) {
    throw new Error('刊载示例缺少有效的固定窗口位置和量尺引线。');
  }
  const { state, terms } = splitTerms(data.reading);
  const reportedAngle = angleOf(data.reading.direction, state === 'defined');
  const vectorAngle = state === 'zero' ? null : reportedAngle;
  const displayAngle = source ? 0 : (vectorAngle ?? 0);
  const exponentSign = terms && terms[1] ? Math.sign(terms[1]) : 0;
  const exponentTube = terms
    ? tube(Math.abs(terms[1]), style.exponentUnit, style.outerRadius, style.outerBaseDepth, style.outerTipDepth)
    : null;
  const coefficientTube = terms
    ? tube(terms[0], style.coefficientUnit, style.innerRadius, style.innerBaseDepth, style.innerTipDepth)
    : null;
  const tip = Math.max(exponentTube ? exponentTube.length + exponentTube.tipDepth : 0,
    coefficientTube ? coefficientTube.length + coefficientTube.tipDepth : 0, 12);
  const back = Math.max(style.outerBaseDepth, style.innerBaseDepth, 12);
  const viewBox: Rect = source ? [0, 0, ...source.frame]
    : recordFrame(tip, state === 'defined' ? style.outerRadius : 14, back, displayAngle);
  return { state, terms, exponentSign, exponentTube, coefficientTube, vectorAngle, displayAngle, viewBox, source };
}

export function splitVectorsFromReading(base: SplitVectorsData, reading: SplitVectorsReading): SplitVectorsData {
  const data: SplitVectorsData = { inputKind: 'record', style: { ...base.style }, reading: structuredClone(reading) };
  splitVectorsGeometry(data);
  return data;
}
