export const riseerImportanceColors = {
  year: '#65c2a7', month: '#fd8e61', classification: '#8ea1cb',
  'enterprise-state': '#e88bc4', 'enterprise-property': '#a6d956',
  'credit-rating': '#ffd930', 'registered-capital': '#e5c395',
} as const;

type Feature = keyof typeof riseerImportanceColors;
type Point = readonly [number, number];
type FeatureValue = {feature: Feature; value: number | null};
type ContributionBand = {feature: Feature; x: number; y: number; width: number; height: number; color: string};
type ValueLine = {kind: 'prediction' | 'actual'; points: readonly Point[]; stroke: string; width: number; dash?: readonly number[]};
type ContextPath = {points: readonly Point[]; stroke: string | null; width: number; fill: string | null; closed: boolean};
type Display = {bands: readonly ContributionBand[]; lines: readonly ValueLine[]};

export type RiSeerImportanceRecord = {id: string; prediction: number | null; actual: number | null; features: readonly FeatureValue[]};
export type RiSeerImportanceOptions = {
  frame: Point; valueDomain: Point; importancePixelsPerUnit: number;
  colors?: Partial<Record<Feature, string>>;
};

type SourceStack = {id: string; kind: 'schematic' | 'observed'; record: RiSeerImportanceRecord; display: Display};
export type RiSeerImportanceSource = {
  inputKind: 'source'; frame: Point; stacks: readonly SourceStack[]; context: readonly ContextPath[];
  sourceEvidence?: unknown;
};
export type RiSeerImportanceData = RiSeerImportanceSource | {
  inputKind: 'record'; records: readonly RiSeerImportanceRecord[]; options: RiSeerImportanceOptions;
};

const limit = 1e6;

function finite(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw Error('贡献和登记数需要有限数值');
  return value;
}

function coordinate(value: unknown): number {
  const n = finite(value);
  if (Math.abs(n) > limit) throw Error('显示坐标超出数值范围');
  return n;
}

function dimension(value: unknown): number {
  const n = coordinate(value);
  if (n <= 0) throw Error('显示尺寸需要正数');
  return n;
}

function pair(value: Point, read: (x: unknown) => number): Point {
  if (!Array.isArray(value) || value.length !== 2) throw Error('需要两个坐标或数值');
  return [read(value[0]), read(value[1])];
}

function feature(value: Feature): Feature {
  if (typeof value !== 'string' || !Object.hasOwn(riseerImportanceColors, value)) throw Error('未知贡献特征');
  return value;
}

function color(value: string): string {
  if (typeof value !== 'string' || !/^#[\da-fA-F]{6}$/.test(value)) throw Error('显示颜色格式无效');
  return value;
}

function points(value: readonly Point[]): Point[] {
  if (!Array.isArray(value) || value.length < 2 || value.length > 256) throw Error('显示路径顶点数量无效');
  return value.map(point => pair(point, coordinate));
}

function readRecord(value: RiSeerImportanceRecord): RiSeerImportanceRecord {
  if (!value || typeof value.id !== 'string' || !value.id.trim() || value.id.length > 256) throw Error('记录标识无效');
  if (!Array.isArray(value.features) || value.features.length > 7) throw Error('贡献特征列表无效');
  const features = value.features.map(item => {
    if (!item) throw Error('贡献特征无效');
    return {feature: feature(item.feature), value: item.value === null ? null : finite(item.value)};
  });
  if (new Set(features.map(item => item.feature)).size !== features.length) throw Error('贡献特征重复');
  return {id: value.id, features, prediction: value.prediction === null ? null : finite(value.prediction),
    actual: value.actual === null ? null : finite(value.actual)};
}

function readRecords(values: readonly RiSeerImportanceRecord[]): RiSeerImportanceRecord[] {
  if (!Array.isArray(values) || !values.length || values.length > 60) throw Error('记录数量无效');
  const records = values.map(readRecord);
  if (new Set(records.map(record => record.id)).size !== records.length) throw Error('记录标识重复');
  return records;
}

function readSource(data: RiSeerImportanceSource) {
  if (!Array.isArray(data.stacks) || !Array.isArray(data.context)) throw Error('原文图符展示格式无效');
  const records = readRecords(data.stacks.map(stack => stack.record));
  const stacks = data.stacks.map((stack: SourceStack, index: number) => {
    const record = records[index]!;
    if (record.id !== stack.id || !['schematic', 'observed'].includes(stack.kind) || record.prediction !== null || record.actual !== null ||
      record.features.some(item => item.value !== null)) throw Error('原文仅提供显示观测值');
    if (!Array.isArray(stack.display?.bands) || !Array.isArray(stack.display?.lines)) throw Error('原文图符展示格式无效');
    const bands = stack.display.bands.map((band: ContributionBand) => {
      if (!record.features.some(item => item.feature === band.feature)) throw Error('原文贡献色带缺少特征归属');
      return {feature: feature(band.feature), x: coordinate(band.x), y: coordinate(band.y),
        width: dimension(band.width), height: dimension(band.height), color: color(band.color)};
    });
    const lines = stack.display.lines.map((line: ValueLine) => {
      if (line.kind !== 'prediction' && line.kind !== 'actual') throw Error('原文登记数参考线类型无效');
      return {kind: line.kind, points: points(line.points), stroke: color(line.stroke), width: dimension(line.width),
        ...(line.dash ? {dash: line.dash.map(dimension)} : {})};
    });
    return {id: stack.id, kind: stack.kind, record, display: {bands, lines}};
  });
  const context = data.context.map((path: ContextPath): ContextPath => {
    if (typeof path.closed !== 'boolean' || path.width < 0) throw Error('原文上下文路径无效');
    return {points: points(path.points), stroke: path.stroke === null ? null : color(path.stroke), width: coordinate(path.width),
      fill: path.fill === null ? null : color(path.fill), closed: path.closed};
  });
  return {frame: pair(data.frame, dimension), stacks, context};
}

function rawDisplay(record: RiSeerImportanceRecord, index: number, layout: {
  space: number; bandWidth: number; height: number; scale: number; domain: Point; colors: RiSeerImportanceOptions['colors'];
}): Display {
  const {space, bandWidth, height, scale, domain, colors} = layout;
  const [low, high] = domain;
  const center = (index + .5) * space;
  const row = (value: number | null): number | null => {
    if (value === null) return null;
    if (value < low || value > high) throw Error('登记数不在调用方给定的数值范围内');
    return coordinate(height * (1 - (value - low) / (high - low)));
  };
  const prediction = row(record.prediction);
  const actual = row(record.actual);
  const linePoints = (y: number): [Point, Point] => [[center - .43 * space, y], [center + .43 * space, y]];
  const lines: ValueLine[] = [];
  if (actual !== null) lines.push({kind:'actual', points: linePoints(actual), width: 1.4, stroke:'#4b4b4b', dash:[6, 4]});
  if (prediction !== null) lines.push({kind:'prediction', points: linePoints(prediction), width: 1.6, stroke:'#191919'});
  const bands: ContributionBand[] = [];
  if (prediction !== null) {
    let negativeTop = prediction;
    let positiveBottom = prediction;
    for (const {feature: name, value} of record.features) {
      if (value === null || value === 0) continue;
      const h = dimension(scale * Math.abs(value));
      const y = value < 0 ? coordinate(negativeTop -= h) : positiveBottom;
      if (value > 0) positiveBottom = coordinate(positiveBottom + h);
      bands.push({feature: name, x: center - bandWidth / 2, y, width: bandWidth, height: h,
        color: colors?.[name] ?? riseerImportanceColors[name]});
    }
  }
  return {bands, lines};
}

export function riSeerImportanceGeometry(data: RiSeerImportanceData) {
  if (!data || (data.inputKind !== 'source' && data.inputKind !== 'record')) throw Error('贡献图输入类型无效');
  if (data.inputKind === 'source') return {inputKind: data.inputKind, ...readSource(data)};
  const records = readRecords(data.records);
  const o = data.options;
  if (!o) throw Error('缺少调用方显示范围');
  const frame = pair(o.frame, dimension);
  const domain = pair(o.valueDomain, finite);
  const span = domain[1] - domain[0];
  if (!(span > 0) || !Number.isFinite(span)) throw Error('登记数值范围需要有限且严格递增');
  const scale = dimension(o.importancePixelsPerUnit);
  const colors = o.colors && Object.fromEntries(Object.entries(o.colors).map(([name, value]) => [feature(name as Feature), color(value)]));
  const space = frame[0] / records.length;
  const layout = {space, bandWidth: space * .5, height: frame[1], domain, scale, colors};
  const stacks = records.map((record, index) => ({id: record.id, kind: 'record' as const, record, display: rawDisplay(record, index, layout)}));
  return {inputKind: data.inputKind, frame, stacks, context: [] as ContextPath[]};
}

export function riSeerImportanceFromRecords(
  records: readonly RiSeerImportanceRecord[], options: RiSeerImportanceOptions,
): RiSeerImportanceData {
  const data = {inputKind: 'record', records, options} as const;
  riSeerImportanceGeometry(data);
  return data;
}
