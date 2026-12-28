import {surface,projectSurface,type Vec3} from '../_shared/tensor.ts';
import {tensorCamera} from '../_shared/general-tensor-3d.ts';
export interface FlowSuperquadricData {
 frame:[number,number];center:[number,number];exponents:[number,number];camera:[number,number,number];
 scale:number;distance:number;light:[number,number,number];low:string;high:string;
 reference?:[number,number,number,number];atlasSize?:[number,number];sourceEvidence?:Record<string,unknown>;
}
const nonnegative=(v:number)=>Number.isFinite(v)?Math.max(0,v):0;
export function flowSuperquadricFaces(data:FlowSuperquadricData){
 const [latitude,azimuth]=data.exponents.map(nonnegative),scale=nonnegative(data.scale),distance=Math.max(2,Number.isFinite(data.distance)?data.distance:12);
 const camera=tensorCamera(...data.camera),lightLength=Math.hypot(...data.light)||1;
 const light=data.light.map(v=>v/lightLength) as [number,number,number];
 const project=(v:Vec3):Vec3=>{const [x,y,z]=camera(v),factor=distance/(distance-z);return [x*factor*scale/44,y*factor*scale/44,z*scale/44];};
 const faces=projectSurface(surface(azimuth,latitude).map(face=>face.map(v=>[v[1],v[0],v[2]] as Vec3)),project,light);
 const points=faces.flatMap(f=>f.points.split(' ').map(p=>p.split(',').map(Number))),xs=points.map(p=>data.center[0]+p[0]),ys=points.map(p=>data.center[1]+p[1]);
 const l=Math.min(0,Math.floor(Math.min(...xs)-2)),t=Math.min(0,Math.floor(Math.min(...ys)-2)),r=Math.max(data.frame[0],Math.ceil(Math.max(...xs)+2)),b=Math.max(data.frame[1],Math.ceil(Math.max(...ys)+2));
 return {faces,viewport:[l,t,r-l,b-t]};
}
export function flowSuperquadricPaint(data:FlowSuperquadricData,shade:number){
 const t=Math.max(0,Math.min(1,(shade-49)/144));
 return '#'+[1,3,5].map(i=>{const low=parseInt(data.low.slice(i,i+2),16)||0,high=parseInt(data.high.slice(i,i+2),16)||0;return Math.round(low+(high-low)*t).toString(16).padStart(2,'0');}).join('');
}
