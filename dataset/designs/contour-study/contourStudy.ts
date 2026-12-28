import { jointPoint } from '../_shared/mcdaRotation.ts';

type Point = [number,number];
export type ContourMode = 'lines'|'combined'|'outline';
export type ContourGuide = 'none'|'ticks'|'grid';
export interface ContourStudyData {
  view:[number,number,number,number];
  values:number[];
  radius:number;
  stroke:number;
  mode:ContourMode;
  fill:boolean;
  guide:ContourGuide;
}

export function contourAxes(values:readonly number[],radius:number) {
  return values.map((value,i) => {
    const raw=Number(value);
    const length=radius*Math.max(0,Math.min(5,Number.isFinite(raw)?raw:0))/5;
    const angle=i*360/values.length;
    return {angle,length,point:jointPoint(angle,length,[0,0])};
  });
}

export function contourTicks(axis:ReturnType<typeof contourAxes>[number],radius:number): [Point,Point][] {
  const step=radius*.32;
  if (step<=0) return [];
  return Array.from({length:Math.floor(axis.length/step)},(_,i) => {
    const pos=jointPoint(axis.angle,(i+1)*step,[0,0]);
    return [jointPoint(axis.angle-90,radius*.05,pos),jointPoint(axis.angle+90,radius*.05,pos)];
  });
}
