import { forceArrowGeometry, forceArrowViewport } from '../_shared/force-arrow.ts';

type Point = [number,number];
export type HandleArrow = {
  from: Point;
  to: Point;
  radius: number;
  headRadius: number;
  headLength: number;
  role: 'rate' | 'height' | 'position' | 'cross' | 'depth';
};
type Bracket = { width: number; points: Point[] };
export type EditHandle = {
  kind: 'emitter' | 'barrier' | 'breach';
  frame: Point;
  center: Point;
  radius: number;
  shift: Point;
  rateScale: number;
  widthScale: number;
  arrows: HandleArrow[];
  brackets: Bracket[];
};

export function handleGeometry(data: EditHandle, fitViewport = false) {
  const finite = (value: number) => Number.isFinite(value) ? value : 0;
  const shift = (point: Point): Point => [point[0]+finite(data.shift[0]),point[1]+finite(data.shift[1])];
  const center = shift(data.center);
  let [left,top,right,bottom] = [0,0,...data.frame];
  function extend(x1: number,y1: number,x2: number,y2: number) {
    left = Math.min(left,x1); top = Math.min(top,y1);
    right = Math.max(right,x2); bottom = Math.max(bottom,y2);
  }
  if (fitViewport) {
    const pad = data.radius+1;
    extend(center[0]-pad,center[1]-pad,center[0]+pad,center[1]+pad);
  }
  const arrows = data.arrows.map(arrow => {
    const tail = shift(arrow.from);
    const dx = arrow.to[0]-arrow.from[0];
    const dy = arrow.to[1]-arrow.from[1];
    const scale = arrow.role==='rate' ? Math.max(0,finite(data.rateScale)) : 1;
    const length = Math.hypot(dx,dy)*scale;
    const headLength = Math.min(length,arrow.headLength);
    const shaftLength = length-headLength;
    const bearing = Math.atan2(dy,dx)*180/Math.PI;
    const shape = { tail, bearing, shaftLength, headLength,
      shaftRadius:arrow.radius,headRadius:arrow.headRadius,endAspect:.17 };
    const mesh = forceArrowGeometry(shape);
    if (fitViewport) {
      const [x,y,w,h] = forceArrowViewport({ ...shape, frame:data.frame });
      extend(x,y,x+w,y+h);
    }
    return { ...mesh, tail, bearing, shaftLength, role:arrow.role, hasTip:headLength>0 };
  });
  const brackets = data.brackets.map(bracket => {
    const [x,y] = data.center;
    const count = bracket.points.length || 1;
    const mid = bracket.points.reduce(([u,v],[a,b]) => [u+a/count,v+b/count], [0,0]);
    const widthChange = Math.max(0,finite(data.widthScale))-1;
    const points = bracket.points.map(([u,v]) => shift([u+widthChange*(mid[0]-x),v+widthChange*(mid[1]-y)]));
    if (fitViewport) {
      const pad = bracket.width/2+1;
      for (const [px,py] of points) extend(px-pad,py-pad,px+pad,py+pad);
    }
    return { width:bracket.width,points };
  });
  return { center,arrows,brackets,viewBox:[left,top,right-left,bottom-top] as const };
}
