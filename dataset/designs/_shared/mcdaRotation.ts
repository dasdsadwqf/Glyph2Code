type Point = [number, number];
type Interval = [number, number];
export interface JointReading { range: Interval; normal: Interval; sample: number | null }
export type JointLayout = 'six-lines' | 'three-lines' | 'three-arcs' | 'six-arcs' | 'projected-arcs' | 'pie-arcs';
export interface McdaRotationData {
  layout: JointLayout;
  annotation: 'plain' | 'labels' | 'legend';
  readings: JointReading[];
  jointSlot: number;
  pairWedges?: Interval[];
}

export const rotationNames = ['Flexion F','Extension E','Abduction Ab','Adduction Ad','Internal rotation Ir','External rotation Er'];
export const rotationColors = ['#7c88eb','#376ba4','#73e235','#329532','#e2a835','#957e32'];
export const normalColors = ['#96a0ef','#5f89b6','#69e837','#35aa35','#e8b037','#aa8f35'];

export function jointPoint(angle: number, radius: number, center: Point): Point {
  const direction = angle * Math.PI / 180;
  return [center[0] + radius * Math.sin(direction),center[1] - radius * Math.cos(direction)]
    .map(value => Math.round(value * 1000) / 1000) as Point;
}

function arcTo(radius: number, start: number, end: number, center: Point) {
  const size = Math.abs(end-start) > 180 ? 1 : 0;
  return `A${radius} ${radius} 0 ${size} ${end>=start ? 1 : 0} ${jointPoint(end,radius,center).join(' ')}`;
}

export function jointArc(center: Point, radius: number, [a,b]: Interval) {
  return `M${jointPoint(a,radius,center).join(' ')} ${arcTo(radius,a,b,center)}`;
}

export function bandPath(center: Point, outer: number, inner: number, [a,b]: Interval) {
  const inside = jointPoint(b,inner,center).join(' ');
  return `${jointArc(center,outer,[a,b])} L${inside} ${arcTo(inner,b,a,center)} Z`;
}

export function markerTransform(center: Point, radius: number, angle: number, inward: boolean) {
  return `translate(${jointPoint(angle,radius,center).join(' ')}) rotate(${angle+(inward?0:180)})`;
}

interface Plane {
  center: readonly [number,number];
  radii: readonly [number,number];
  offset: readonly [number,number];
}

export const projectionPlanes: Plane[] = [
  {center:[378,333], radii:[82,337], offset:[35,0]},
  {center:[378,331], radii:[340,339], offset:[0,0]},
  {center:[378,334], radii:[340,91], offset:[0,35]},
];

function ellipsePoint(plane: Plane, angle: number, side: number): Point {
  const unit = jointPoint(angle, 10000, [0,0]);
  return [plane.center[0]+plane.radii[0]*unit[0]/10000+side*plane.offset[0],
    plane.center[1]+plane.radii[1]*unit[1]/10000+side*plane.offset[1]];
}

function ellipseTo(plane: Plane, a: number, b: number, side: number) {
  return `A${plane.radii.join(' ')} 0 ${Math.abs(b-a)>180?1:0} ${b>=a?1:0} ${ellipsePoint(plane,b,side).join(' ')}`;
}

export function projectedArc(plane: Plane, [a,b]: Interval) {
  return `M${ellipsePoint(plane,a,0).join(' ')} ${ellipseTo(plane,a,b,0)}`;
}

export function projectedBand(plane: Plane, [a,b]: Interval) {
  if (!plane.offset.some(Boolean)) return bandPath([...plane.center],plane.radii[0]+35,plane.radii[0]-35,[a,b]);
  return `M${ellipsePoint(plane,a,1).join(' ')} ${ellipseTo(plane,a,b,1)} L${ellipsePoint(plane,b,-1).join(' ')} ${ellipseTo(plane,b,a,-1)} Z`;
}

export function projectedMarker(plane: Plane, reading: number, orientation: number) {
  return `translate(${ellipsePoint(plane,reading,0).join(' ')}) rotate(${orientation})`;
}

export function radialIndicator(center: Point, near: number, far: number, reading: number) {
  return `M${jointPoint(reading,near,center).join(' ')}L${jointPoint(reading,far,center).join(' ')}`;
}
