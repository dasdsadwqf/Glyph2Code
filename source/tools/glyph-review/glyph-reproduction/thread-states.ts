export type ThreadStatesMode = 'numeric' | 'ordinal' | 'histogram';

export interface ThreadStatesData {
  mode: ThreadStatesMode;
  amount: number;
  values: number[];
  weights: number[];
  ordinalPitch: number;
  color: string;
  baseline: 'state' | 'neutral' | 'none';
  feature: string;
  state: string;
  figure: number;
  descending?: boolean;
}

const positive = (value: number) => Number.isFinite(value) ? Math.max(0, value) : 0;

export function projectThreadStates(mode: ThreadStatesMode, amount: number, values: readonly number[],
  weights: readonly number[], ordinalPitch: number, descending = false) {
  const samples = values.map((value, index) => ({ value: positive(value), weight: positive(weights[index] ?? 1) }));
  if (mode !== 'histogram') samples.sort((a,b) => descending ? b.value - a.value : a.value - b.value);
  const total = samples.reduce((sum, sample) => sum + sample.weight, 0);
  const width = positive(amount);
  const pitch = positive(ordinalPitch);
  let x = 0;
  return samples.filter((sample) => sample.weight > 0).map(({ value, weight }) => {
    const span = width*weight/total;
    const height = mode === 'ordinal' ? pitch : value;
    const y = mode === 'ordinal' ? -(Math.round(value)+1)*pitch : 0-height;
    const rect = { x, y, width: span, height };
    x += span;
    return rect;
  });
}

export function threadStatesArea(marks: ReturnType<typeof projectThreadStates>) {
  if (!marks.length) return '';
  const last = marks[marks.length-1];
  const roof = marks.map(({ x,y,width }) => `V ${y} H ${x+width}`).join(' ');
  return `M 0 0 ${roof} V 0 H 0 Z`;
}
