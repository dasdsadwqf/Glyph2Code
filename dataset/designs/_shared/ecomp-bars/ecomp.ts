import{annularPath,polar}from'../smartadp.ts';import{orderedStarGeometry}from'../ordered-star.ts';
import type { NativeLabelProfile } from './ecomp-native-labels.ts';
export interface ECompRecord{businessId:string;ratings:number[];priceLevel:number|null}
export interface ECompOptions{referenceCount:number;referenceRadius:number;countMax:number;meanColors:string[];emptyColor:string;lowCountMeanDiskFraction?:number}
export interface ECompSelection{box:[number,number,number,number];stroke:number;color:string}
export interface ECompBarScale{offset:number;color:string;stroke:number;tickHeight:number;endInsets:[number,number];meanColor:string}
export interface ECompStarStyle {
 rayInk?: {originOffsets: [number, number][]; endOffsets: [number,number][]; widths: number[]}
 priceDividers: {stops: number[]; widths: number[]; color: string}
 angles: number[]
 axisEnds: number[]
 edgeStrokes: number[]
 diskStroke: {color: string; width: number}
 arrow: {color: string; height: number; width: number}
 labels: {font: 'Calibri'|'Arial'|'Segoe UI'; size: number; offsets: [number, number][]}
}
export interface ECompData{inputKind:'display-proxy'|'record';layout:'pie'|'star'|'bars';frame:[number,number];center:[number,number];radius:number;innerRadius:number;startAngle:number;values:number[];colors:string[];overallColor:string;overallPosition:number|null;priceLevel:number|null;price:[number,number,number,number];priceColor:string;priceBorderColor?:string;background:string;borderColor:string;strokeWidth:number;priceStrokeWidth:number;linkWidth:number;linkArrow:number;plot:[number,number,number,number];plotBackground:string;softness?:number;axisLabelSize?:number;axisLabelOffset?:number;markerWidth:number;markerHeight:number;businessId:string;record:ECompRecord|null;options:ECompOptions|null;reference?:number[];atlasSize?:number[];sourceEvidence?:any;sourceSelection?:ECompSelection;barScale?:ECompBarScale;starStyle?:ECompStarStyle;nativeLabelProfile?:NativeLabelProfile}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);const rgb=(v:unknown):v is string=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v);const five=(a:unknown):a is string[]=>Array.isArray(a)&&a.length===5&&a.every(rgb);
function meanColor(mean:number,colors:string[]){const v=Math.min(4,Math.max(0,mean-1)),i=Math.floor(v),j=Math.min(4,i+1),f=v-i;return'#'+[1,3,5].map(p=>Math.round(parseInt(colors[i]!.slice(p,p+2),16)*(1-f)+parseInt(colors[j]!.slice(p,p+2),16)*f).toString(16).padStart(2,'0')).join('');}
export function ecompFromRecord(base:ECompData,record:ECompRecord,options:ECompOptions):ECompData {
  const data = {...base, inputKind:'record' as const, record:structuredClone(record), options:structuredClone(options)};
  delete data.sourceSelection;
  delete data.nativeLabelProfile;
  ecompGeometry(data);
  return data;
}
export function ecompGeometry(d:ECompData){
 if(!d||!['display-proxy','record'].includes(d.inputKind)||!['pie','star','bars'].includes(d.layout)||!Array.isArray(d.frame)||d.frame.length!==2||!d.frame.every(v=>finite(v)&&v>0)||!Array.isArray(d.center)||d.center.length!==2||!d.center.every(finite)||!Array.isArray(d.price)||d.price.length!==4||!d.price.every(finite)||d.price[2]<=0||d.price[3]<=0||!Array.isArray(d.plot)||d.plot.length!==4||!d.plot.every(finite)||d.plot[2]<=0||d.plot[3]<=0||![d.radius,d.innerRadius,d.startAngle,d.strokeWidth,d.priceStrokeWidth,d.linkWidth,d.linkArrow,d.markerWidth,d.markerHeight].every(finite)||d.radius<=0||d.innerRadius<0||[d.strokeWidth,d.priceStrokeWidth,d.linkWidth,d.linkArrow,d.markerWidth,d.markerHeight].some(v=>v<0)||!five(d.colors)||![d.background,d.borderColor,d.priceColor,d.plotBackground].every(rgb))throw Error('Invalid business glyph layout, canvas, circle, chart or price scale, or RGB color');
 if(!rgb(d.priceBorderColor??d.borderColor))throw Error('Price frame colors require six-digit RGB');if(![d.softness??0,d.axisLabelSize??0,d.axisLabelOffset??0].every(v=>finite(v)&&v>=0))throw Error('Softening and scale labels must be finite and nonnegative');
 const selection = d.inputKind === 'display-proxy' ? d.sourceSelection ?? null : null;
 if (selection) {
  if (!Array.isArray(selection.box) || selection.box.length !== 4 || !selection.box.every(finite)
      || !finite(selection.stroke) || selection.stroke <= 0 || !rgb(selection.color))
   throw Error('Map selection requires a valid rectangle, stroke width and explicit color');
  const [left, top, width, height] = selection.box;
  const halfStroke = selection.stroke / 2;
  if (width <= selection.stroke || height <= selection.stroke || left < halfStroke || top < halfStroke
     || left + width + halfStroke > d.frame[0] || top + height + halfStroke > d.frame[1])
   throw Error('Map selection must fit entirely in the fixed frame');
 }
 let values=d.values,overallColor=d.overallColor,meanPosition=d.overallPosition,radius=d.radius,businessId=d.businessId,priceLevel=d.priceLevel;let stats:{total:number;mean:number|null}|null=null;
 if(d.inputKind==='record'){
  const r=d.record,o=d.options;
  if(!r||typeof r.businessId!=='string'||!r.businessId.trim()||!Array.isArray(r.ratings)||r.ratings.length!==5||r.ratings.some(v=>!Number.isSafeInteger(v)||v<0)||!Object.hasOwn(r,'priceLevel')||(r.priceLevel!==null&&(!Number.isInteger(r.priceLevel)||r.priceLevel<1||r.priceLevel>4)))throw Error('Provide business ID, full review counts for all five levels and price level 1–4 or null. Missing values cannot count as 0');
  if(!o||![o.referenceCount,o.referenceRadius,o.countMax].every(v=>finite(v)&&v>0)||!five(o.meanColors)||!rgb(o.emptyColor))throw Error('Specify shared count and area scales, a five-level mean rating palette and a zero-review color');
  const total=r.ratings.reduce((a,v)=>a+v,0);if(!Number.isSafeInteger(total))throw Error('Total comment count exceeds the safe integer range');const mean=total?r.ratings.reduce((a,v,i)=>a+v*(i+1),0)/total:null;
  if(d.layout!=='pie'&&r.ratings.some(v=>v>o.countMax))throw Error('Comment count exceeds the shared axis maximum. No clipping or automatic rescaling');
  stats={total,mean};values=r.ratings.map(v=>v/(d.layout==='pie'?(total||1):o.countMax));radius=d.layout==='pie'?o.referenceRadius*Math.sqrt(total/o.referenceCount):d.radius;overallColor=mean===null?o.emptyColor:meanColor(mean,o.meanColors);meanPosition=mean===null?null:(mean-1)/4;businessId=r.businessId;priceLevel=r.priceLevel;
 }
 if(typeof businessId!=='string'||!businessId.trim()||!Array.isArray(values)||values.length!==5||!values.every(v=>finite(v)&&v>=0&&v<=1)||!rgb(overallColor)||(meanPosition!==null&&(!finite(meanPosition)||meanPosition<0||meanPosition>1))||(priceLevel!==null&&(!Number.isInteger(priceLevel)||priceLevel<1||priceLevel>4))||!finite(radius))throw Error('Incomplete business display fractions, mean color, price or identity');
 const sum=values.reduce((a,v)=>a+v,0);if(d.layout==='pie'&&sum!==0&&Math.abs(sum-1)>1e-8)throw Error('The five pie shares must sum to 1 unless all are explicitly 0');
 const [cx,cy]=d.center;
 let angle=d.startAngle;const sectors=values.flatMap((v,i)=>{const span=360*v,start=angle;angle+=span;return span?[{index:i,value:v,start,end:angle,span,full:span>=360-1e-8,color:d.colors[i]!,path:span>=360-1e-8?'':annularPath(cx,cy,radius,0,start,angle)}]:[];});
 const starStyle = d.layout==='star' ? d.starStyle : undefined;
 const priceDividers=starStyle?.priceDividers,rayInk=starStyle?.rayInk;
 const arrayOf = (items: unknown, n: number): items is number[] =>
  Array.isArray(items) && items.length === n && items.every(finite);
 if (d.inputKind==='display-proxy' && d.layout!=='star' && d.starStyle!==undefined)
  throw Error('Invalid radar chart style');
 if (starStyle!==undefined && (!starStyle || !arrayOf(starStyle.angles,5)
  || !arrayOf(starStyle.axisEnds,5) || starStyle.axisEnds.some(offset=>radius+offset<=0)
  || !arrayOf(starStyle.edgeStrokes,5) || starStyle.edgeStrokes.some(width=>width<=0)
  || !starStyle.diskStroke || !rgb(starStyle.diskStroke.color)
  || !finite(starStyle.diskStroke.width) || starStyle.diskStroke.width<=0
  || !starStyle.arrow || !rgb(starStyle.arrow.color) || !finite(starStyle.arrow.height)
  || !finite(starStyle.arrow.width) || starStyle.arrow.height<=0 || starStyle.arrow.width<=0
  || !priceDividers || !arrayOf(priceDividers.stops,3) || !arrayOf(priceDividers.widths,3)
  || !priceDividers.stops.every((stop,i)=>stop>(priceDividers.stops[i-1]??0)&&stop<1)
  || !priceDividers.widths.every(width=>width>0) || !rgb(priceDividers.color)
  || (rayInk!==undefined&&(!rayInk||!Array.isArray(rayInk.originOffsets)||rayInk.originOffsets.length!==5
      || !rayInk.originOffsets.every(offset=>arrayOf(offset,2))||!Array.isArray(rayInk.endOffsets)||rayInk.endOffsets.length!==5
      || !rayInk.endOffsets.every(offset=>arrayOf(offset,2))||!arrayOf(rayInk.widths,5)|| rayInk.widths.some(width=>width<=0)))
  || !starStyle.labels || !['Calibri','Arial','Segoe UI'].includes(starStyle.labels.font)
  || !finite(starStyle.labels.size) || starStyle.labels.size<=0
  || !Array.isArray(starStyle.labels.offsets) || starStyle.labels.offsets.length!==5
  || !starStyle.labels.offsets.every(offset=>arrayOf(offset,2))))
  throw Error('Invalid radar chart style');
 const stops=priceDividers?[0,...priceDividers.stops,1]:[0,.25,.5,.75,1];
 const price=priceDividers ? stops.slice(0,-1).map((start,i)=>({
  x:d.price[0]+d.price[2]*4*start,y:d.price[1],width:d.price[2]*4*(stops[i+1]!-start),height:d.price[3],
  filled:priceLevel!==null&&i<priceLevel,color:priceLevel!==null&&i<priceLevel?d.priceColor:'#ffffff'
 })) : Array.from({length:4},(_,i)=>({x:d.price[0]+i*d.price[2],y:d.price[1],width:d.price[2],height:d.price[3],filled:priceLevel!==null&&i<priceLevel,color:priceLevel!==null&&i<priceLevel?d.priceColor:'#ffffff'}));
 const star=d.layout==='star'?orderedStarGeometry({values,dataClass:'ecomp',size:d.frame,center:d.center,radius,strokeWidth:d.strokeWidth,axisStrokeWidth:d.strokeWidth,renderStyle:'dosfa',rotation:starStyle?0:d.startAngle+90,axisAngles:starStyle?.angles,showContour:true}):null;
 const starPresentation = star && starStyle ? {
  style: starStyle,
  axes: star.axes.map((axis, index) => {
   const end = polar(cx,cy,radius+starStyle.axisEnds[index]!,axis.angle);
   const [dx,dy] = starStyle.labels.offsets[index]!;
   const [ox,oy]=rayInk?.originOffsets[index]??[0,0];
   const [ex,ey]=rayInk?.endOffsets[index]??[0,0];
   return {index:axis.index,from:{x:cx+ox,y:cy+oy},end:{x:end.x+ex,y:end.y+ey},
     width:rayInk?.widths[index]??d.strokeWidth,label:{x:end.x+dx,y:end.y+dy}};
  }),
  edges:star.axes.map((axis,index)=>({
   index:axis.index,from:axis.point,to:star.axes[(index+1)%star.axes.length]!.point,width:starStyle.edgeStrokes[index]!
  }))
 } : null;
 const scale=d.layout==='bars'?d.barScale:undefined;
 if(d.inputKind==='display-proxy'&&d.layout!=='bars'&&d.barScale!==undefined)throw Error('Invalid mean rating scale settings');
 if(scale!==undefined && (!scale||!Array.isArray(scale.endInsets)||scale.endInsets.length!==2||![scale.offset,scale.stroke,scale.tickHeight,...scale.endInsets].every(v=>finite(v)&&v>=0)||!rgb(scale.color)||!rgb(scale.meanColor)||scale.endInsets[0]+scale.endInsets[1]>=d.plot[2]))throw Error('Invalid mean rating scale settings'); const bars=values.map((v,i)=>({index:i,x:d.plot[0]+d.plot[2]*i/5,y:d.plot[1]+d.plot[3]*(1-v),width:d.plot[2]/5,height:d.plot[3]*v,color:d.colors[i]!}));const marker=meanPosition===null?null:{x:d.plot[0]+d.plot[2]*meanPosition,y:d.plot[1]+d.plot[3]+(scale?.offset??d.markerHeight),width:d.markerWidth,height:d.markerHeight};
 const topPrice=d.price[1]+d.price[3],px=priceDividers?price[2]!.x:d.price[0]+d.price[2]*2,arrowHeight=starStyle?.arrow.height??d.linkArrow*2,priceLink={x:px,y1:topPrice,y2:starPresentation?.axes[0]?.end.y??(d.layout==='bars'?d.plot[1]:cy),arrow:d.linkArrow?`${px},${topPrice} ${px-d.linkArrow},${topPrice+arrowHeight} ${px+d.linkArrow},${topPrice+arrowHeight}`:''};
 const points=d.layout==='bars'?[[d.plot[0],d.plot[1]],[d.plot[0]+d.plot[2],d.plot[1]+d.plot[3]+(scale?scale.offset+Math.max(scale.tickHeight,d.markerHeight)/2:d.markerHeight*2)]]:[[cx-Math.max(radius,d.innerRadius),cy-Math.max(radius,d.innerRadius)],[cx+Math.max(radius,d.innerRadius),cy+Math.max(radius,d.innerRadius)]];points.push([d.price[0],d.price[1]],[d.price[0]+4*d.price[2],topPrice]);if(starPresentation){points.splice(0,2);const text=starPresentation.style.labels.size;for(const a of starPresentation.axes){points.push([a.end.x,a.end.y],[a.label.x-text*.25,a.label.y-text*.5],[a.label.x+text*.35,a.label.y+text*.15]);}}else if(star){points.splice(0,2);for(const a of star.axes){points.push([a.end.x,a.end.y]);if(d.axisLabelSize){const lx=a.end.x+Math.cos(a.angle*Math.PI/180)*(d.axisLabelOffset??0),ly=a.end.y+Math.sin(a.angle*Math.PI/180)*(d.axisLabelOffset??0);points.push([lx-d.axisLabelSize*.4,ly-d.axisLabelSize/2],[lx+d.axisLabelSize*.4,ly+d.axisLabelSize/2]);}}}const pad=Math.max(d.strokeWidth,d.priceStrokeWidth,d.layout==='bars'?d.markerWidth:0,scale?.stroke??0)/2+1,x=Math.min(0,...points.map(p=>Math.floor(p[0]!-pad))),y=Math.min(0,...points.map(p=>Math.floor(p[1]!-pad))),right=Math.max(d.frame[0],...points.map(p=>Math.ceil(p[0]!+pad))),bottom=Math.max(d.frame[1],...points.map(p=>Math.ceil(p[1]!+pad)));const viewBox:[number,number,number,number]=[x,y,right-x,bottom-y];if(!viewBox.every(finite))throw Error('Business glyph geometry exceeds finite range');
 return{businessId,stats,values,radius,innerRadius:d.innerRadius,overallColor,meanPosition,priceStrokeColor:d.priceBorderColor??d.borderColor,price,sectors,star,starPresentation,bars,marker,priceLink,viewBox,sourceSelection:selection};
}
