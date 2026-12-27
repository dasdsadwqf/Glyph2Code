type Point = [number, number];
export type Sentiment = 'neutral' | 'positive' | 'negative';
// Angular position and width encode when the observed activity crosses the
// timeline. Radial offsets describe its start and extent in display units.
export type ActivityBand = [angle: number, width: number, inner: number, outer: number, sentiment: Sentiment];

export interface TargetVueBehavior {
  frame: Point;
  center: Point;
  radius: number;
  span: Point;
  userRadius: number;
  anomalyTone: number;
  outline: number;
  bands: ActivityBand[];
  schematic: boolean;
  durationScale: number;
}

export function pointOnTimeline(center: Point, radius: number, angle: number): Point {
  const theta = angle * Math.PI / 180;
  return [center[0] + Math.max(0, radius) * Math.sin(theta),
          center[1] - Math.max(0, radius) * Math.cos(theta)];
}

export function threadSegment(center: Point, radius: number, angle: number, inner: number, outer: number, scale: number) {
  return {
    start: pointOnTimeline(center, radius + inner * scale, angle),
    end: pointOnTimeline(center, radius + outer * scale, angle),
  };
}

export function behaviorArc(data: TargetVueBehavior) {
  const [start, end] = data.span;
  const a = pointOnTimeline(data.center, data.radius, start);
  if (end - start === 360) {
    const middle = pointOnTimeline(data.center, data.radius, start + 180);
    const half = `A${data.radius},${data.radius} 0 0 1 `;
    return `M${a.join(',')} ${half}${middle.join(',')} ${half}${a.join(',')}`;
  }
  const b = pointOnTimeline(data.center, data.radius, end);
  return `M${a.join(',')} A${data.radius},${data.radius} 0 ${end-start>180 ? 1 : 0} 1 ${b.join(',')}`;
}

export function behaviorBandPoints(data: TargetVueBehavior, band: ActivityBand) {
  const [angle, width, inner, outer] = band;
  const l = threadSegment(data.center, data.radius, angle-width/2, inner, outer, data.durationScale);
  const r = threadSegment(data.center, data.radius, angle+width/2, inner, outer, data.durationScale);
  return [l.start, l.end, r.end, r.start];
}

export function behaviorBand(data: TargetVueBehavior, band: ActivityBand) {
  return behaviorBandPoints(data, band).map(point => point.join(',')).join(' ');
}
