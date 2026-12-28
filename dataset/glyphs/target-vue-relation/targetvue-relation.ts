type Point = [number, number];

export interface RelationNode {
  id: number;
  center: Point;
  radius: number;
  anomalyTone: number;
  outline: number;
}

export interface TargetVueRelation {
  frame: Point;
  focus: number;
  nodes: RelationNode[];
  edges: { source: number; target: number; bend: Point }[];
}

export function relationCurve(start: Point, end: Point, bend: Point) {
  const dx = end[0]-start[0];
  const dy = end[1]-start[1];
  const length = Math.hypot(dx, dy);
  if (!length) return '';
  const points = bend.map((offset, index) => {
    const t = (index+1)/3;
    return [start[0]+dx*t-dy/length*offset, start[1]+dy*t+dx/length*offset].join(',');
  });
  return `M${start.join(',')} C${points.join(' ')} ${end.join(',')}`;
}
