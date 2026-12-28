type Pair = [number, number];

interface AngularBand {
  radii: Pair;
  domain: Pair;
  color: string;
}

export interface SmartAdpDashboard {
  frameSize: Pair;
  center: Pair;
  rim: number;
  lineWidth: number;
  circleColor: string;
  relativeCost: number;
  weekdayReach: number;
  weekendReach: number;
  speed: number;
  reach: AngularBand;
  reachColor: string;
  divider: number;
  ticks: { angle: number; start: number; end: number; color: string }[];
  speedBand: AngularBand & { gap: number; palette: string[] };
  speedRange?: { range: Pair; quartiles: Pair; rangeRadii: Pair; quartileRadii: Pair; quartileColor: string };
  needle: { length: number; halfWidth: number };
  pointsOfInterest: { angle: number; distance: number; value: number }[];
  pointScale: number;
  costScale: number;
}

export interface Membership {
  start: number;
  end: number;
  rimOffset: number;
  width: number;
  color: string;
  visible: boolean;
  highlighted: boolean;
}

export interface SmartAdpLocation {
  frameSize: Pair;
  center: Pair;
  costScale: number;
  relativeCost: number;
  color: string;
  outline?: { color: string; width: number };
  members: Membership[];
  roads: { from: Pair; to: Pair; width: number }[];
  roadColor: string;
  centerMark?: { color: string; width: number; length: number };
}

const unit = (value: number) => Number.isFinite(value) ? Math.max(0, Math.min(1,value)) : 0;

export function coverageAngles(domain: Pair, divider: number, weekdays: number, weekends: number): Pair {
  return [divider - (divider-domain[0])*unit(weekdays), divider + (domain[1]-divider)*unit(weekends)];
}

export function gaugeAngle(value: number, [start,end]: Pair) {
  return start+(end-start)*unit(value);
}

export function radialSize(reference: number, value: number) {
  return reference*unit(value);
}

export function membershipBand(radius: number, member: Membership): Pair | null {
  if (!member.visible) return null;
  const outer = radius*(1+member.rimOffset);
  const width = radius * member.width * (member.highlighted ? 2 : 1);
  return [Math.max(0,outer-width),outer];
}
