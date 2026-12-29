export interface CommentGlyphValues {
  mode: 'reduced' | 'stance' | 'dimension' | 'indicator';
  stances: number[];
  indicators?: number[];
  aggregate?: {
    sizeFraction: number;
    startAngle: number;
    scale: 'linear' | 'area';
  };
}

export const commentStances = ['Far left', 'Left', 'Conflicting positions', 'No stance', 'Unknown', 'Right', 'Far right'];
export const commentStanceColors = ['#b5191b', '#f2bac8', '#888888', '#cccccc', '#ffffff', '#8bcdf3', '#405bd2'];
export const commentDimensions = ['Correlation', 'Rationality', 'Respect', 'Solution'];
export const commentDimensionColors = ['#ff8000', '#f7d719', '#659f54', '#88539d'];
const counts = [3, 4, 5, 3];
const finiteWeight = (n: number) => Number.isFinite(n) && n > 0 ? n : 0;

export function projectCommentGlyph(data: CommentGlyphValues) {
  const detailed = data.mode === 'indicator';
  const reduced = data.mode === 'reduced';
  const dimension = data.mode === 'dimension';
  const radius = dimension ? 32 : 40;
  const stanceInner = reduced || data.mode === 'stance' ? 22 : dimension ? 38 : 42;
  const order = reduced ? [5, 6, 2, 3, 4, 1, 0] : [6, 5, 3, 2, 1, 0, 4];
  const total = order.reduce((sum, key) => sum + finiteWeight(data.stances[key]), 0);
  let angle = data.aggregate?.startAngle ?? -90;
  const stances = order.filter(key => finiteWeight(data.stances[key])).map(category => {
    const start = angle;
    angle += 360 * data.stances[category] / total;
    return { category, start, end: angle, full: data.stances[category] === total };
  });
  const subdivisions = dimension ? [1, 1, 1, 1] : counts;
  const linear = data.aggregate?.scale === 'linear';
  const fraction = Math.min(1, finiteWeight(data.aggregate?.sizeFraction ?? 0));
  const sizeArc = fraction > 0 ? { start: 90 - 180*fraction, end: 90 + 180*fraction, full: fraction === 1 } : undefined;
  let index = 0;
  const indicators = detailed || dimension ? subdivisions.flatMap((count, group) =>
    Array.from({ length: count }, (_, slot) => {
      const value = Math.min(1, finiteWeight(data.indicators?.[index] ?? 0));
      index += 1;
      return { group, slot, value, radius: radius * (linear ? value : Math.sqrt(value)),
        start: group * 90 + slot * 90 / count, end: group * 90 + (slot + 1) * 90 / count };
    })) : [];
  return { radius, stanceInner, stances, indicators, sizeArc };
}
