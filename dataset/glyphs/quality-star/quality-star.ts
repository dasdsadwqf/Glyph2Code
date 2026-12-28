import {polar} from '../_shared/smartadp.ts';
export interface QualityStarData {
  frame:[number,number];center:[number,number];radius:number;verticalRatio:number;phase:number;
  values:number[];valueQuality:(number|null)[];recordQuality:number;
  axisColor:string;recordLow:string;recordHigh:string;axisWidth:[number,number];perimeterWidth:number;
}
const unit=(v:number)=>Number.isFinite(v)?Math.max(0,Math.min(1,v)):0;
const nonnegative=(v:number)=>Number.isFinite(v)?Math.max(0,v):0;
export function qualityRecordColor(data:QualityStarData,quality=data.recordQuality){
  const a=[1,3,5].map(i=>parseInt(data.recordLow.slice(i,i+2),16)||0);
  const b=[1,3,5].map(i=>parseInt(data.recordHigh.slice(i,i+2),16)||0);
  return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*unit(quality)).toString(16).padStart(2,'0')).join('');
}
export function qualityStarGeometry(data:QualityStarData){
  const [cx,cy]=data.center,radius=nonnegative(data.radius),aspect=nonnegative(data.verticalRatio);
  const low=nonnegative(data.axisWidth[0]),high=Math.max(low,nonnegative(data.axisWidth[1]));
  const axes=data.values.map((value,i)=>{
    const v=unit(value),angle=(Number.isFinite(data.phase)?data.phase:0)+i*360/Math.max(1,data.values.length);
    const p=polar(cx,cy,radius*v,angle),point={x:p.x,y:cy+(p.y-cy)*aspect};
    const quality=data.valueQuality[i]??null;
    return {point,quality,width:low+(high-low)*unit(quality??0),visible:v>0&&quality!==null};
  });
  const margin=Math.max(nonnegative(data.perimeterWidth),high)/2;
  const xs=axes.map(a=>a.point.x),ys=axes.map(a=>a.point.y);
  const left=Math.min(0,Math.floor(Math.min(cx,...xs)-margin)),top=Math.min(0,Math.floor(Math.min(cy,...ys)-margin));
  const right=Math.max(data.frame[0],Math.ceil(Math.max(cx,...xs)+margin)),bottom=Math.max(data.frame[1],Math.ceil(Math.max(cy,...ys)+margin));
  return {axes,polygon:axes.map(a=>`${a.point.x},${a.point.y}`).join(' '),recordColor:qualityRecordColor(data),viewport:[left,top,right-left,bottom-top]};
}
