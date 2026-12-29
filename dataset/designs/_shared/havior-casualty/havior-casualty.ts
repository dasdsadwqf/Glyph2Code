export type CasualtyMode = 'coxcomb' | 'target' | 'pie';
type Triple<T> = [T, T, T];

export interface CasualtyData {
  mode: CasualtyMode;
  frame: [number, number, number, number];
  center: [number, number];
  core: number;
  values: Triple<number | null>;
  scale: { mode: 'example' } | { mode: 'relative'; radiusSpan: number };
  reportedCounts?: Triple<number | null>;
}

export const casualtyNames = ['Death', 'Injured', 'Affected'] as const;
const exampleColors = ['#fb8072', '#bc80bd', '#8dd3c7'];
const applicationColors = ['#ff8073', '#ba80be', '#8fd3cc'];

export function casualtyGeometry(data: CasualtyData) {
  const safe = data.values.map(n => n !== null && Number.isFinite(n) ? Math.max(n, 0) : 0);
  const total = safe.reduce((a, b) => a + b, 0);
  const [cx, cy] = data.center;
  const colors = data.scale.mode === 'example' ? exampleColors : applicationColors;
  let pieStart = -90;
  const sectors = safe.map((value, index) => {
    let start = -150 + 120 * index;
    let span = value > 0 ? 120 : 0;
    let radius = data.core + 9 * value;
    let inner = 0;
    if (data.mode === 'target') {
      start = -90;
      span = 90 * Math.min(value, 4);
      radius = 10 + 6 * index;
      inner = index === 0 ? 0 : radius - 6;
    } else if (data.mode === 'pie') {
      start = pieStart;
      span = total > 0 ? 360 * value / total : 0;
      pieStart += span;
      // The two Fig. 5 examples calibrate the area scale, including its baseline.
      radius = Math.sqrt(12.38 + 59.785 * total);
    } else if (data.scale.mode === 'relative') {
      radius = data.core + data.scale.radiusSpan * Math.min(value, 1);
    }
    return { start, end: start + span, radius, inner, fill: colors[index]! };
  });
  return { cx, cy, sectors, core: data.core, coreFill: data.scale.mode === 'example' ? '#d9d9d9' : '#adadb0' };
}
