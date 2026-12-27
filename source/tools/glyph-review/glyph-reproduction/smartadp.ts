export type SmartAdpDesign = 'C' | 'D' | 'E';

export interface SmartAdpData {
  /** Weekday and weekend coverage as a fraction of the respective available targets. */
  weekdayReach: number;
  weekendReach: number;
  /** Average traffic speed normalized to the scale of the glyph. */
  speed: number;
  /** Cost normalized to the maximum circle radius. */
  relativeCost: number;
  circleColor: string;
}

export const frames = {
  C: { width: 260, height: 264, cx: 132.39, cy: 167.138, rim: 93.7, reachOuter: 0, cost: 46.85, band: 15.616 },
  D: { width: 228, height: 236, cx: 129.006, cy: 139.138, rim: 93.7, reachOuter: 124.934, cost: 46.85, band: 0 },
  E: { width: 224, height: 236, cx: 125.48, cy: 136.458, rim: 90.454, reachOuter: 120.612, cost: 45.228, band: 15.076 },
} as const;

// Reconstructed from Figure 3 geometry. The authors' underlying values are unavailable.
export const referenceData: Readonly<Record<SmartAdpDesign, Readonly<SmartAdpData>>> = {
  C: { weekdayReach: 0.6835, weekendReach: 0.5329, speed: 0.667, relativeCost: 1, circleColor: '#f47c34' },
  D: { weekdayReach: 1 / 3, weekendReach: 0.4, speed: 0.667, relativeCost: 1, circleColor: '#f47c34' },
  E: { weekdayReach: 1 / 3, weekendReach: 0.4, speed: 0.6875, relativeCost: 1, circleColor: '#f47c34' },
};

const fraction = (value: number) => Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;

export function projectGlyph(design: SmartAdpDesign, data: Readonly<SmartAdpData>) {
  const weekday = fraction(data.weekdayReach);
  const weekend = fraction(data.weekendReach);
  const speed = fraction(data.speed);
  const reachDivider = design === 'C' ? frames.C.cx : -90;
  return {
    reachDivider,
    reachStart: reachDivider - weekday * (design === 'C' ? 124.935 : 135),
    reachEnd: reachDivider + weekend * (design === 'C' ? 62.467 : 45),
    costRadius: fraction(data.relativeCost) * frames[design].cost,
    pointerAngle: design === 'E' ? null : -210 + 241 * speed,
    speedBlocks: design === 'D' ? 0 : design === 'C' ? 12 : 12 * speed,
  };
}

export function polar(cx: number, cy: number, radius: number, angle: number) {
  const radians = angle * Math.PI / 180;
  return { x: cx + radius * Math.cos(radians), y: cy + radius * Math.sin(radians) };
}

export function annularPath(cx: number, cy: number, outer: number, inner: number, start: number, end: number) {
  if (end <= start) return '';
  const [a, b, c, d] = [polar(cx, cy, outer, start), polar(cx, cy, outer, end),
    polar(cx, cy, inner, end), polar(cx, cy, inner, start)];
  const large = end - start > 180 ? 1 : 0;
  return `M ${a.x} ${a.y} A ${outer} ${outer} 0 ${large} 1 ${b.x} ${b.y} L ${c.x} ${c.y} A ${inner} ${inner} 0 ${large} 0 ${d.x} ${d.y} Z`;
}
