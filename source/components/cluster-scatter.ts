export type ClusterScatterData =
  | { mode: 'radar' | 'columns'; means: number[]; deviations: number[]; colors?: string[] }
  | { mode: 'z' | 'line' | 'bars' | 'wave'; departures: number[]; colors?: string[];
      baselineRatio?: number; rim?: { selected: boolean; pointFraction?: number } };

const clamp = (x: number, min: number, max: number) =>
  Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : 0;

export function radarStatistics(means: readonly number[], deviations: readonly number[]) {
  const mean = means.map(x => clamp(x, 0, 1));
  const sd = mean.map((_, i) => clamp(deviations[i], 0, 1));
  return {
    mean,
    lower: mean.map((value, i) => clamp(value - sd[i], 0, 1)),
    upper: mean.map((value, i) => clamp(value + sd[i], 0, 1)),
  };
}

export function signedProfile(departures: readonly number[], subdivisions = 20, closed = true) {
  const values = departures.map(x => clamp(x, -.5, .5));
  const tangent = (incoming: number, outgoing: number) =>
    incoming * outgoing > 0 ? 2*incoming*outgoing/(incoming+outgoing) : 0;
  return values.flatMap((a, index) => {
    if (!closed && index === values.length-1) return [a];
    const b = values[(index+1) % values.length];
    const delta = b-a;
    const startSlope = closed ? 0 : tangent(a-(values[index-1] ?? a-delta), delta);
    const endSlope = closed ? 0 : tangent(delta, (values[index+2] ?? b+delta)-b);
    return Array.from({ length: subdivisions }, (_, i) => {
      const t = i / subdivisions;
      return a + delta*t*t*(3-2*t) + t*(1-t)*(startSlope*(1-t)-endSlope*t);
    });
  });
}
