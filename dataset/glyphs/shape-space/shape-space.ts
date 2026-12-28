import {polar} from '../_shared/smartadp.ts';
interface ShapeSpaceCommon {
 frame:[number,number];values:number[];domain:[number,number];timePosition:number;
 colorRange:[[number,number,number],[number,number,number]];
 reference?:[number,number,number,number];atlasSize?:[number,number];
}
export type ShapeSpaceData=ShapeSpaceCommon&(
 {mode:'star';center:[number,number];radius:[number,number];startAngle:number;clockwise:boolean}|
 {mode:'profile';origin:[number,number];width:number;height:number}
);
export function shapeSpaceGeometry(d:ShapeSpaceData){
 if(d.mode!=='star'&&d.mode!=='profile')throw Error('Invalid shape-space mode');
 if(!d.values.length)throw Error('An N-Gram cannot be empty');
 if(![...d.frame,...d.domain,d.timePosition,...d.values,...d.colorRange.flat()].every(Number.isFinite))throw Error('N-Gram inputs must be finite');
 if(d.frame.some(v=>v<=0)||d.domain[1]<=d.domain[0])throw Error('Invalid N-Gram frame or domain');
 const normalized=d.values.map(v=>Math.max(0,Math.min(1,(v-d.domain[0])/(d.domain[1]-d.domain[0]))));
 const t=Math.max(0,Math.min(1,d.timePosition)),fill='rgb('+d.colorRange[0].map((v,i)=>Math.round(Math.max(0,Math.min(255,v+(d.colorRange[1][i]-v)*t)))).join(',')+')';
 const viewport=(points:number[][]):[number,number,number,number]=>{
  const xmin=Math.min(0,...points.map(p=>p[0])),ymin=Math.min(0,...points.map(p=>p[1]));
  const left=xmin>=-1e-7?0:Math.floor(xmin),top=ymin>=-1e-7?0:Math.floor(ymin);
  const xmax=Math.max(d.frame[0],...points.map(p=>p[0])),ymax=Math.max(d.frame[1],...points.map(p=>p[1]));
  const right=xmax<=d.frame[0]+1e-7?d.frame[0]:Math.ceil(xmax),bottom=ymax<=d.frame[1]+1e-7?d.frame[1]:Math.ceil(ymax);
  return [left,top,right-left,bottom-top];
 };
 if(d.mode==='star'){
  if(d.values.length<3)throw Error('A star needs at least three samples');
  if(![...d.center,...d.radius,d.startAngle].every(Number.isFinite)||d.radius.some(v=>v<=0))throw Error('Invalid star layout');
  const points=normalized.map((v,i)=>{const p=polar(0,0,v,d.startAngle+(d.clockwise?1:-1)*i*360/normalized.length);return [d.center[0]+p.x*d.radius[0],d.center[1]+p.y*d.radius[1]] as [number,number];});
  return {mode:'star' as const,points,fill,viewBox:viewport(points)};
 }
 if(![...d.origin,d.width,d.height].every(Number.isFinite)||d.width<=0||d.height<=0)throw Error('Invalid profile layout');
 const bars=normalized.map((v,i)=>({x:d.origin[0]+i*d.width/normalized.length,y:d.origin[1]-v*d.height,width:d.width/normalized.length,height:v*d.height}));
 const profilePoints=[[d.origin[0],d.origin[1]],...bars.flatMap(b=>[[b.x,b.y],[b.x+b.width,b.y]]),[d.origin[0]+d.width,d.origin[1]]];
 return {mode:'profile' as const,bars,profilePoints,fill,viewBox:viewport(profilePoints)};
}
