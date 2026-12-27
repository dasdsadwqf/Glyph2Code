export const dropoutPalette = ['#8dd3c7', '#fff66c', '#fb8072', '#377eb8'] as const;

export interface DropoutAssignment {
  mean: number;
  lowerTick: number | null;
  arcEnd: number;
  radius: number;
}

export interface DropoutValues {
  outerRadius: number;
  innerRadius: number;
  clickShares: number[];
  assignment: DropoutAssignment | null;
}

export function clickstreamGeometry(outer: number, inner: number, counts: readonly number[]) {
  if (!(outer > 0 && inner < outer)) return [];
  const values = dropoutPalette.map((_, i) => Number.isFinite(counts[i]) ? Math.max(0, counts[i]) : 0);
  const total = values.reduce((sum, value) => sum+value, 0);
  if (!total) return [];
  let angle = -90;
  return values.flatMap((value, channel) => {
    if (value <= 0) return [];
    const start = angle;
    angle += 360*value/total;
    return [{ channel, start, end: angle, full: value === total }];
  });
}

function scorePoint(fraction: number, radius: number) {
  const angle = fraction*2*Math.PI;
  return { x: Math.sin(angle)*radius, y: -Math.cos(angle)*radius };
}

export function assignmentGeometry(data: DropoutAssignment) {
  const clamp = (value: number) => Math.max(0,Math.min(1,Number(value)||0));
  const mean = clamp(data.mean);
  const end = Math.max(mean,clamp(data.arcEnd));
  const radius = Math.max(0,Number(data.radius)||0);
  const dot = scorePoint(mean,radius);
  const tip = scorePoint(end,radius);
  const tick = (fraction: number) => {
    const from = scorePoint(fraction,Math.max(0,radius-2));
    const to = scorePoint(fraction,radius+3.5);
    return `M${from.x},${from.y}L${to.x},${to.y}`;
  };
  return { radius, dot, full: end===1,
    arc: end>0 && end<1 ? `M0,${-radius}A${radius},${radius} 0 ${end>.5?1:0} 1 ${tip.x},${tip.y}` : '',
    lower: data.lowerTick==null ? null : tick(Math.min(mean,clamp(data.lowerTick))),
    upper: end>0 && end<1 ? tick(end) : null };
}
