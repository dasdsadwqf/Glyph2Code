import { polar } from '../_shared/smartadp.ts';

const exampleColors = ['#a50026', '#dd4030', '#fed284', '#d1ebef', '#5382bb'];

export function rhythmSectors(weights: readonly number[], colors: readonly string[] = exampleColors) {
  const values = colors.map((_, index) => {
    const value = weights[index];
    return Number.isFinite(value) ? Math.max(0, value) : 0;
  });
  const total = values.reduce((sum, weight) => sum + weight, 0);
  if (!total) return [];
  let angle = -90;
  return values.flatMap((value, index) => {
    if (!value) return [];
    const width = value * 360 / total;
    const start = polar(50, 50, 47, angle);
    angle += width;
    const end = polar(50, 50, 47, angle);
    return [{
      color: colors[index], full: width >= 359.9999, proportion: value / total,
      path: `M50,50 L${start.x},${start.y} A47 47 0 ${width > 180 ? 1 : 0} 1 ${end.x},${end.y} Z`,
    }];
  });
}
