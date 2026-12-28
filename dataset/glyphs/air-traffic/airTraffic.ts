import { annularPath, polar } from '../_shared/smartadp.ts';

export interface AirTrafficData {
  frame: [number, number]; center: [number, number]; radius: number;
  background: string; body: string; rim: string; rimWidth: number;
  heading?: number; headingReach: number; headingColor: string; headingWidth: number;
  bodyPattern?: boolean;
  headingBands: { start: number; span: number; color: string; opacity?: number; pattern?: boolean }[];
  rocd?: {
    radius: number; ticks: { value: number; angle: number }[]; limits: [number, number];
    value: number; color: string; width: number;
    bands: { range: [number, number]; color: string; opacity?: number; pattern?: boolean }[];
    fontSize: number; labelRadius: number;
    selected?: { start: number; span: number; color: string; label: string; labelAt: [number, number]; fontSize: number;
      pattern?: { pitch: number; width: number; phase: [number, number] } };
  };
}

export function rateAngle(ticks: { value: number; angle: number }[], value: number) {
  const ordered = [...ticks].sort((a, b) => a.value - b.value);
  if (!ordered.length) return 0;
  if (ordered.length === 1) return ordered[0].angle;
  const i = Math.max(0, Math.min(ordered.length - 2, ordered.findIndex(tick => tick.value >= value) - 1));
  const index = value > ordered.at(-1)!.value ? ordered.length - 2 : i;
  const a = ordered[index], b = ordered[index + 1];
  return a.angle + (value - a.value) / Math.max(1e-10, b.value - a.value) * (b.angle - a.angle);
}

export function airTrafficGeometry(data: AirTrafficData) {
  const [cx, cy] = data.center;
  const ray = (angle: number, radius: number) => {
    const p = polar(cx, cy, radius, angle);
    return `M ${cx} ${cy} L ${p.x} ${p.y}`;
  };
  const r = data.rocd;
  const zone = (radius: number, a: number, b: number, inner = 0) =>
    annularPath(cx, cy, radius, inner, Math.min(a, b), Math.max(a, b));
  return {
    heading: data.heading === undefined ? undefined : {
      start: data.center, end: Object.values(polar(cx, cy, data.radius * data.headingReach, data.heading - 90)) as [number, number],
    },
    headingBands: data.headingBands.map(band => ({ ...band,
      path: zone(data.radius, band.start - 90, band.start + band.span - 90, r?.radius ?? 0) })),
    rocdLimits: r ? zone(r.radius, rateAngle(r.ticks, r.limits[0]), rateAngle(r.ticks, r.limits[1])) : '',
    rocdNeedle: r ? ray(rateAngle(r.ticks, r.value), r.radius) : '',
    rocdZero: r ? ray(rateAngle(r.ticks, 0), r.radius) : '',
    rocdBands: r?.bands.map(band => ({ ...band, path: zone(r.radius,
      rateAngle(r.ticks, band.range[0]), rateAngle(r.ticks, band.range[1])) })) ?? [],
    labels: r?.ticks.map(tick => {
      const p = polar(cx, cy, r.labelRadius, tick.angle);
      return { ...tick, x: p.x, y: p.y, text: tick.value >= 0 ? `+${tick.value}` : String(tick.value) };
    }) ?? [],
    selected: r?.selected ? zone(r.radius, r.selected.start - 90, r.selected.start + r.selected.span - 90) : '',
  };
}
