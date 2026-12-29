import {orderedStarGeometry,type OrderedStarData} from '../_shared/ordered-star.ts';
type Pair=readonly[number,number];
export interface SurveyProfileData {
 mode:'linear'|'radial';frame:Pair;values:readonly number[];domains:readonly Pair[];
 color:string;strokeWidth:number;axisWidth:number;origin:Pair;extent:Pair;
 center:Pair;radius:number;verticalRatio:number;startAngle:number;rotation:number;showSpokes:boolean;
 dataXInset?:number;dataXSpan?:number;
 reference?:readonly[number,number,number,number];atlasSize?:Pair;
}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
export function surveyProfileGeometry(d:SurveyProfileData){
 if(!d||!['linear','radial'].includes(d.mode))throw Error('Choose linear or radial position encoding');
 if(!Array.isArray(d.values)||d.values.length<(d.mode==='radial'?3:2)||d.values.some(v=>!finite(v)))throw Error('Supply complete finite data. Missing does not mean zero');
 if(!Array.isArray(d.domains)||d.domains.length!==d.values.length||d.domains.some(v=>!Array.isArray(v)||v.length!==2||!v.every(finite)||v[1]<=v[0]))throw Error('Each dimension requires an explicit increasing domain');
 const normalized=d.values.map((v,i)=>(v-d.domains[i]![0])/(d.domains[i]![1]-d.domains[i]![0]));
 if(normalized.some(v=>v<0||v>1))throw Error('Value outside specified domain. No clipping or automatic fitting');
 for(const pair of[d.frame,d.origin,d.extent,d.center])if(!Array.isArray(pair)||pair.length!==2||!pair.every(finite))throw Error('Invalid display position or dimensions');
 if(![d.strokeWidth,d.axisWidth,d.radius,d.verticalRatio,d.startAngle,d.rotation].every(finite)||d.frame.some(v=>v<=0)||d.extent.some(v=>v<=0)||d.strokeWidth<=0||d.axisWidth<0||d.radius<=0||d.verticalRatio<=0||typeof d.showSpokes!=='boolean'||!/^#[\da-f]{6}$/i.test(d.color))throw Error('Invalid stroke width, color, scale or layout');
 if(d.mode==='radial'){
  const radial:OrderedStarData={values:d.values,valueDomains:d.domains,size:d.frame,center:d.center,radius:d.radius,verticalRatio:d.verticalRatio,rotation:d.rotation,axisAngles:d.values.map((_,i)=>d.startAngle+i*360/d.values.length),strokeWidth:d.strokeWidth,axisStrokeWidth:d.showSpokes?d.strokeWidth:0,dataClass:d.color,renderStyle:'dosfa',shapeRendering:'geometricPrecision',showContour:true};
  const g=orderedStarGeometry(radial);
  return {normalized,points:g.axes.map(a=>[a.point.x,a.point.y]as[number,number]),axes:[]as Pair[][],radial,viewBox:g.viewBox.split(' ').map(Number)};
 }
 const inset=d.dataXInset??0,span=d.dataXSpan??d.extent[0];
 if(!finite(inset)||!finite(span)||span<=0)throw Error('Invalid horizontal spacing or start position of the polyline');
 const points=normalized.map((v,i)=>[d.origin[0]+inset+i*span/(d.values.length-1),d.origin[1]-v*d.extent[1]]as[number,number]);
 const axes=[[d.origin,[d.origin[0],d.origin[1]-d.extent[1]]as Pair],[d.origin,[d.origin[0]+d.extent[0],d.origin[1]]as Pair]];
 const pad=Math.max(d.strokeWidth,d.axisWidth)/2+1,all=[...points,...axes.flat()],left=Math.min(0,...all.map(p=>p[0]-pad)),top=Math.min(0,...all.map(p=>p[1]-pad));
 return {normalized,points,axes,radial:undefined,viewBox:[left,top,Math.max(d.frame[0],...all.map(p=>p[0]+pad))-left,Math.max(d.frame[1],...all.map(p=>p[1]+pad))-top]};
}
export function surveyProfileFromRecord(base:SurveyProfileData,record:{values:readonly number[];domains?:readonly Pair[]}){
 if(!record||typeof record!=='object'||Array.isArray(record))throw Error('Provide values and optional per-dimension domains');
 const d={...base,values:record.values,domains:record.domains??base.domains};surveyProfileGeometry(d);return d;
}
