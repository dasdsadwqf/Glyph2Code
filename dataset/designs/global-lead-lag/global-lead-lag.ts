import { barGeometry } from '../_shared/biofabric-bars.ts';

type Point = readonly [number, number];
type Segment = readonly [number, number, number, number];
type Plot = { x: number; y: number; width: number; height: number; radius: number; strokeWidth: number; dividerWidth: number };
type TextMark = { text: string; x: number; y: number; size: number; align?: 'middle' | 'start' };
type Guide = { segments: readonly Segment[]; text: readonly TextMark[]; strokeWidth: number };
type Display = { plot: Plot; barLabels: readonly TextMark[]; barRatios: readonly number[];
  keywords: readonly TextMark[]; guide: Guide | null };
type RecordData = { keywords: readonly string[]; totalTimepoints: number;
  groups: readonly { label: string; ledTimepoints: number | null }[] };
export type GlobalLeadLagInput = { frame: Point } & (
  { inputKind: 'record'; record: RecordData } |
  { inputKind: 'display-proxy'; record: null; display: Display }
);

const finite = (value: number) => typeof value === 'number' && Number.isFinite(value);
const ratio = (value: number) => finite(value) && value >= 0 && value <= 1;
const validText = (value: string) => typeof value === 'string' && value.trim().length > 0 && value.length <= 140;

function geometry(plot: Plot, barRatios: readonly (number | null)[]) {
  const step = plot.width / barRatios.length;
  const baseline = plot.y + plot.height;
  const bars = barRatios.map((value, index) => {
    const body = barGeometry('table', { value: (value ?? 0) * plot.height, x: plot.x + index * step,
      y: baseline, thickness: step, color: '' });
    return { ...body, ratio: value };
  });
  return { bars, dividers: bars.slice(1).map((bar, index) => ({
    x: bar.x - plot.dividerWidth / 2,
    leadingTop: bars[index].y,
    trailingTop: bar.y,
    bottom: baseline,
  })) };
}

function recordInput(data: RecordData, frame: Point) {
  if (!data || !Number.isSafeInteger(data.totalTimepoints) || data.totalTimepoints <= 0 ||
      !Array.isArray(data.groups) || data.groups.length === 0 || data.groups.length > 12 ||
      !Array.isArray(data.keywords) || data.keywords.length === 0 || data.keywords.length > 8 ||
      !data.keywords.every(validText)) {
    throw new RangeError('Specify a valid time point count, groups and keywords');
  }
  const ratios = data.groups.map(({ label, ledTimepoints }) => {
    if (!validText(label) || ledTimepoints !== null && (!Number.isSafeInteger(ledTimepoints) ||
        ledTimepoints < 0 || ledTimepoints > data.totalTimepoints)) {
      throw new RangeError('Leading time point count must be between zero and the total number of time points');
    }
    return ledTimepoints === null ? null : ledTimepoints / data.totalTimepoints;
  });
  const [w, h] = frame;
  const size = Math.min(h * .17, w * .062);
  const plot = { x: w * .05, y: h * .16, width: Math.min(w * .48, size * data.groups.length * 1.65),
    height: h * .48, radius: size * .22, strokeWidth: size * .13, dividerWidth: size * .09 };
  const step = plot.width / data.groups.length;
  const barLabels = data.groups.map(({ label }, i): TextMark => ({ text: label,
    x: plot.x + (i + .5) * step, y: plot.y + plot.height + size * .92,
    size: Math.min(size * .8, step * .72), align: 'middle' }));
  const keywords = data.keywords.map((text, i): TextMark => ({ text,
    x: plot.x + plot.width + w * .05, y: h * (i + 1) / (data.keywords.length + 1) + size * .25,
    size: Math.min(size, h * .77 / data.keywords.length) }));
  return { plot, barLabels, keywords, totalTimepoints: data.totalTimepoints, guide: null, ...geometry(plot, ratios) };
}

function publishedInput(data: Extract<GlobalLeadLagInput, { inputKind: 'display-proxy' }>) {
  if (data.record !== null) throw new RangeError('Unknown raw record for source window');
  const { plot, barLabels, barRatios, keywords, guide } = data.display;
  if (!Object.values(plot).every(finite) || plot.height <= 0 || plot.width <= 0 || plot.radius < 0 ||
      !Array.isArray(barRatios) || barRatios.length !== barLabels.length || barRatios.length < 1 ||
      barRatios.length > 12 || !barRatios.every(ratio) || !Array.isArray(keywords) || keywords.length > 8) {
    throw new RangeError('Invalid source bar chart scale or bounds');
  }
  return { plot, barLabels, keywords, totalTimepoints: null, guide, ...geometry(plot, barRatios) };
}

export function globalLeadLagGeometry(data: GlobalLeadLagInput) {
  if (!data || !Array.isArray(data.frame) || data.frame.length !== 2 ||
      !data.frame.every(value => finite(value) && value >= 40 && value <= 2048)) {
    throw new RangeError('Invalid global lead-lag canvas');
  }
  if (data.inputKind !== 'record' && data.inputKind !== 'display-proxy') throw new RangeError('Invalid input type');
  const view = data.inputKind === 'record' ? recordInput(data.record, data.frame) : publishedInput(data);
  return { ...view, frame: data.frame };
}
