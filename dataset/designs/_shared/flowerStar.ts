import { polar } from './smartadp.ts';
export interface FlowerStarData {
 kind:'flower'|'star';frame:[number,number];center:[number,number];radii:[number,number];color:string;axisWidth:number;
 values:number[];labels:[number,number,number][];
}
// Shared drop construction with a narrower waist calibrated to Figure 1's unit-valued petals.
// The curve is common to every case; individual records change its scale through their values.
export const flowerPetalPath='M1.48 0C.4 0-.42 .7-1 1C-1.67 1-1.67-1-1-1C-.42-.7.4 0 1.48 0Z';
/** Additive unit-drop primitive: tip at0, round cap ending at1. Existing study path/defaults above are unchanged. */
export function flowerDropUnitPath(profile:{waist:number;shoulder:number;capCenter:number;halfWidth:number}){
 const{waist,shoulder,capCenter,halfWidth}=profile;if([waist,shoulder,capCenter,halfWidth].some(v=>typeof v!=='number'||!Number.isFinite(v))||waist<0||waist>capCenter||shoulder<0||shoulder>capCenter||capCenter<=0||capCenter>=1||halfWidth<=0)throw Error('Invalid shared teardrop shape parameters');const cap=capCenter+(1-capCenter)*4/3;return`M0 0C${waist} 0 ${shoulder} ${halfWidth} ${capCenter} ${halfWidth}C${cap} ${halfWidth} ${cap} ${-halfWidth} ${capCenter} ${-halfWidth}C${shoulder} ${-halfWidth} ${waist} 0 0 0Z`;
}
export function flowerStarAxes(data:FlowerStarData) {
 return data.values.map((v,i)=>{
  const value=Number.isFinite(v)?Math.max(0,Math.min(1,v)):0,angle=i*360/data.values.length;
  const p=polar(0,0,value,angle),e=polar(0,0,1,angle);
  return {value,angle,point:{x:data.center[0]+p.x*data.radii[0],y:data.center[1]+p.y*data.radii[1]},
   end:{x:data.center[0]+e.x*data.radii[0],y:data.center[1]+e.y*data.radii[1]}};
 });
}
export function flowerPetalTransform({value,angle}:{value:number;angle:number}) {
 // The drop construction has a tip at x=1.48 and a cubic cap at x=-1.5025.
 // Scaling both dimensions keeps tip radius and length linear in the attribute value.
 return `rotate(${angle+180}) scale(${value/2.9825} ${value*.5/2.9825}) translate(-1.48 0)`;
}
