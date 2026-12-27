type KeywordRow = {
  keyword: string;
  dataset: 'topic' | 'pcs';
  frame: [number, number];
  xStart: number;
};

export type KeywordTrendData = KeywordRow & ({
  kind: 'series';
  firstYear: number;
  values: (number | null)[];
  xStep: number;
  zeroY: number;
  countScale: number;
  strokeWidth: number;
} | {
  kind: 'count';
  count: number;
  barY: number;
  barHeight: number;
  textX: number;
  textY: number;
});

function countValue(value: number) {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

export function keywordSeriesPoints(
  values: readonly (number | null)[], x: number, step: number, zero: number, scale: number,
) {
  return values.flatMap((count, i) => count === null ? [] : [[x + i * step, zero - countValue(count) * scale]]);
}

export function keywordBarWidth(count: number) {
  return countValue(count) * .0395;
}
