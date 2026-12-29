import{polar}from'../_shared/smartadp.ts';
import type {SpatialFrequencyPublicationSampling} from './spatial-frequency-sampling.ts';
// Set Size Matters: ordinal levels 0/1/2/3 -> 0/3/6/12 cycles per turn.
// Vizent sine construction: https://github.com/urban-data-science-nexus/vizent/blob/main/vizent/glyph_shapes.py
// Geometry is generated from parameters; source contours/pixels are never used as output.
type Pair=[number,number];
export interface SpatialFrequencyRecord{id:string;riskLevel:number}
export interface SpatialFrequencyData{inputKind:'display-proxy'|'record';frame:Pair;center:Pair;radius:number;frequency:number;phase:number;meanRadius:number;amplitude:number;innerRatio:number;centerRatio:number;centerOffset?:Pair;background:string;outerColor:string;waveColor:string;innerColor:string;centerColor:string;record:SpatialFrequencyRecord|null;reference?:[number,number,number,number];atlasSize?:Pair;sourceEvidence?:any;publicationSampling?:SpatialFrequencyPublicationSampling}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const rgb=(v:unknown)=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v);
export function spatialFrequencyFromRecord(base:SpatialFrequencyData,record:SpatialFrequencyRecord):SpatialFrequencyData{const d={...base,inputKind:'record'as const,record:structuredClone(record)};delete d.publicationSampling;spatialFrequencyGeometry(d);return d;}

export function spatialFrequencyRadius(d: Pick<SpatialFrequencyData,'radius'|'meanRadius'|'amplitude'>,frequency: number,theta: number) {
  return d.radius*(d.meanRadius+d.amplitude*Math.sin(frequency*theta));
}
export function spatialFrequencyGeometry(d:SpatialFrequencyData){
 if(!d||!['display-proxy','record'].includes(d.inputKind)||!Array.isArray(d.frame)||d.frame.length!==2||!d.frame.every(x=>finite(x)&&x>0)||!Array.isArray(d.center)||d.center.length!==2||!d.center.every(finite)||![d.radius,d.phase,d.meanRadius,d.amplitude,d.innerRatio,d.centerRatio].every(finite)||d.radius<=0||d.amplitude<0||d.meanRadius+d.amplitude>1||d.meanRadius-d.amplitude<=d.innerRatio||d.innerRatio<=0||d.centerRatio<0||d.centerRatio>=d.innerRatio)throw Error('Invalid spatial frequency canvas, position, radius or concentric level');
 for(const c of[d.background,d.outerColor,d.waveColor,d.innerColor,d.centerColor])if(!rgb(c))throw Error('Spatial frequency colors must be six-digit RGB values');
 let frequency=d.frequency,id='display-only';
 if(d.inputKind==='record'){const r=d.record;if(!r||typeof r.id!=='string'||!r.id.trim()||!Number.isInteger(r.riskLevel)||r.riskLevel<0||r.riskLevel>3)throw Error('Provide a nonempty ID and an explicit risk level of 0/1/2/3. Missing values cannot count as 0');frequency=[0,3,6,12][r.riskLevel]!;id=r.id;}
 if(!finite(frequency)||!Number.isInteger(frequency)||frequency<0||frequency>180)throw Error('Spatial frequency must be an integer from 0 to 180 cycles');
 const points=Array.from({length:720},(_,i):Pair=>{const r=spatialFrequencyRadius(d,frequency,i*Math.PI/360);const p=polar(d.center[0],d.center[1],r,i/2-90+d.phase);return[p.x,p.y];});
 const offset=d.centerOffset??[0,0];if(!Array.isArray(offset)||offset.length!==2||!offset.every(finite)||Math.hypot(...offset)+d.centerRatio>d.innerRatio)throw Error('Position mark must stay inside the center disc with a finite offset');
 const [cx,cy]=d.center,R=d.radius;const l=Math.min(0,Math.floor(cx-R-1)),t=Math.min(0,Math.floor(cy-R-1)),right=Math.max(d.frame[0],Math.ceil(cx+R+1)),bottom=Math.max(d.frame[1],Math.ceil(cy+R+1));
 return{id,frequency,points,path:points.map((p,i)=>(i?'L':'M')+p.join(',')).join(' ')+'Z',outer:{cx,cy,r:R},inner:{cx,cy,r:R*d.innerRatio},dot:{cx:cx+offset[0]*R,cy:cy+offset[1]*R,r:R*d.centerRatio},viewBox:[l,t,right-l,bottom-t]as[number,number,number,number]};
}
