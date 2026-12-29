import {annularPath,polar} from '../_shared/smartadp.ts';
import {summaryFromSamples} from '../_shared/moment-summary.ts';
export interface TpflowRingPart {id:string;fraction:number;color:string;quartiles:[number,number,number]|null;deviationState:'observed'|'unknown'|'empty'|'hidden'}
export interface TpflowRingRecord {id:string;magnitude:number|null;parts:{id:string;weight:number|null;color:string;normalizedDeviations:(number|null)[]|null}[]}
export interface TpflowRingOptions {magnitudeReference:number;radiusAtReference:number;showDeviation:boolean}
export interface TpflowRingData {
  inputKind:'display-proxy'|'record';frame:[number,number];center:[number,number];display:{radius:number;parts:TpflowRingPart[]};record:TpflowRingRecord|null;options:TpflowRingOptions|null;
  innerRatio:number;startAngle:number;fill:string;outline:string;outlineWidth:number;quantileWidth:number;quantileSpan:number;quantileColor:string;
  showQuantileLabels:boolean;labelFontSize:number;labelOffsets:[[number,number],[number,number],[number,number]];
  grid:{partIndex:number;offset:number;ticks:number[];width:number;dash:[number,number];fontSize:number}|null;
  softness:number;stateRadius:number;reference?:[number,number,number,number];atlasSize?:[number,number];sourceEvidence?:any;
}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const rgb=(v:unknown)=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v);
const identity=(v:unknown)=>typeof v==='string'&&!!v.trim();
function optionsValid(o:TpflowRingOptions|null):asserts o is TpflowRingOptions {
  if(!o||![o.magnitudeReference,o.radiusAtReference].every(v=>finite(v)&&v>0)||typeof o.showDeviation!=='boolean')throw Error('Specify shared size reference, reference radius and whether to show deviations.');
}
function arc(cx:number,cy:number,r:number,a:number,b:number){const p=polar(cx,cy,r,a),q=polar(cx,cy,r,b);return `M ${p.x} ${p.y} A ${r} ${r} 0 ${b-a>180?1:0} 1 ${q.x} ${q.y}`;}
export function tpflowRingGeometry(d:TpflowRingData){
  if(!d||!['display-proxy','record'].includes(d.inputKind)||!Array.isArray(d.frame)||d.frame.length!==2||!d.frame.every(v=>finite(v)&&v>0)||!Array.isArray(d.center)||d.center.length!==2||!d.center.every(finite))throw Error('Invalid canvas, center or data mode.');
  if(![d.innerRatio,d.startAngle,d.outlineWidth,d.quantileWidth,d.quantileSpan,d.labelFontSize,d.softness,d.stateRadius].every(finite)||d.innerRatio<0||d.innerRatio>=1||Math.min(d.outlineWidth,d.quantileWidth,d.softness)<0||d.quantileSpan<=0||d.quantileSpan>180||d.labelFontSize<=0||d.stateRadius<=0||![d.fill,d.outline,d.quantileColor].every(rgb)||typeof d.showQuantileLabels!=='boolean'||!Array.isArray(d.labelOffsets)||d.labelOffsets.length!==3||!d.labelOffsets.every(p=>Array.isArray(p)&&p.length===2&&p.every(finite)))throw Error('Invalid ring width, angle, RGB, stroke width, font or label offset.');
  if(d.grid!==null){const g=d.grid;if(!g||!Number.isInteger(g.partIndex)||g.partIndex<0||!finite(g.offset)||g.offset<0||!finite(g.width)||g.width<0||!finite(g.fontSize)||g.fontSize<=0||!Array.isArray(g.ticks)||g.ticks.length<2||g.ticks.some((v,i)=>!finite(v)||v< -1||v>1||i>0&&v<=g.ticks[i-1]!)||!Array.isArray(g.dash)||g.dash.length!==2||!g.dash.every(v=>finite(v)&&v>0))throw Error('Deviation scale requires valid partition indices, increasing normalized ticks and explicit styling.');}
  let radius:number|null=d.display?.radius,status:'display-estimate'|'observed'|'unknown'|'empty'|'zero'='display-estimate';let sourceParts:TpflowRingPart[]=[];
  if(d.inputKind==='display-proxy'){
    if(d.record!==null||d.options!==null||!d.display||!finite(d.display.radius)||d.display.radius<=0||!Array.isArray(d.display.parts))throw Error('Default display estimates require a positive radius and partitions. Do not include records that would be ignored.');
    sourceParts=d.display.parts.map(p=>({...p,quartiles:p.quartiles===null?null:[...p.quartiles] as [number,number,number]}));
    let sum=0;for(const p of sourceParts){if(!p||!identity(p.id)||!finite(p.fraction)||p.fraction<0||p.fraction>1||!rgb(p.color)||!['observed','unknown','empty','hidden'].includes(p.deviationState)||p.deviationState==='observed'&&(!Array.isArray(p.quartiles)||p.quartiles.length!==3||p.quartiles.some((v,i)=>!finite(v)||v< -1||v>1||i>0&&v<p.quartiles![i-1]!))||p.deviationState!=='observed'&&p.quartiles!==null)throw Error('Invalid partition ratio, deviation state or ordered quartile estimates.');sum+=p.fraction;}
    if(!sourceParts.length||Math.abs(sum-1)>1e-10)throw Error('Default display fractions must sum to 1. Do not fill gaps with equal shares.');
  }else{
    optionsValid(d.options);const o=d.options,r=d.record;
    if(r===null){radius=null;status='unknown';}
    else{
      if(!r||!identity(r.id)||!(r.magnitude===null||finite(r.magnitude)&&r.magnitude>=0)||!Array.isArray(r.parts))throw Error('Provide a record ID, nonnegative size or null and a partition array.');
      if(r.magnitude!==null&&r.magnitude>o.magnitudeReference)throw Error('Size exceeds shared reference. No clipping.');
      const ids=new Set<string>();let largest=0,unknownWeight=false;
      for(const p of r.parts){if(!p||!identity(p.id)||ids.has(p.id)||!rgb(p.color)||!(p.weight===null||finite(p.weight)&&p.weight>=0)||!(p.normalizedDeviations===null||Array.isArray(p.normalizedDeviations)&&p.normalizedDeviations.every(v=>v===null||finite(v)&&v>=-1&&v<=1)))throw Error('Require unique partition IDs, nonnegative weights or null, RGB and normalized deviations in [-1,1] or null. Do not infer normalization.');ids.add(p.id);if(p.weight===null)unknownWeight=true;else largest=Math.max(largest,p.weight);}
      radius=r.magnitude===null?null:o.radiusAtReference*Math.sqrt(r.magnitude/o.magnitudeReference);
      status=radius===null||unknownWeight?'unknown':r.magnitude===0?'zero':!r.parts.length||largest===0?'empty':'observed';
      if(!unknownWeight&&largest>0){const sum=r.parts.reduce((s,p)=>s+p.weight!/largest,0);sourceParts=r.parts.map(p=>{const a=p.normalizedDeviations;let quartiles:[number,number,number]|null=null,state:TpflowRingPart['deviationState']=!o.showDeviation?'hidden':a===null||a.some(v=>v===null)?'unknown':!a.length?'empty':'observed';if(state==='observed'){const s=summaryFromSamples(a as number[],1).statistics;quartiles=[s.q1!,s.median,s.q3!];}return {id:p.id,fraction:(p.weight!/largest)/sum,color:p.color,quartiles,deviationState:state};});}
    }
  }
  if(new Set(sourceParts.map(p=>p.id)).size!==sourceParts.length)throw Error('Partition IDs must be unique.');
  const [cx,cy]=d.center;let cursor=d.startAngle;
  const parts=sourceParts.filter(p=>p.fraction>0).map(p=>{const start=cursor,end=cursor+p.fraction*360;cursor=end;const outer=radius??0,inner=outer*d.innerRatio,path=outer===0?'':end-start>=360-1e-9?annularPath(cx,cy,outer,inner,start,start+180)+' '+annularPath(cx,cy,outer,inner,start+180,end):annularPath(cx,cy,outer,inner,start,end);return {...p,start,end,angle:(start+end)/2,path};});
  const arcs:{part:string;index:number;value:number;radius:number;start:number;end:number;path:string}[]=[],labels:{text:string;x:number;y:number;size:number;rotation:number}[]=[];
  if(radius!==null&&radius>0)for(const p of parts)if(p.quartiles)for(let i=0;i<3;i++){const value=p.quartiles[i]!,r=radius*(1+value),start=p.angle-d.quantileSpan/2,end=p.angle+d.quantileSpan/2;arcs.push({part:p.id,index:i,value,radius:r,start,end,path:arc(cx,cy,r,start,end)});if(d.showQuantileLabels){const at=polar(cx,cy,r,end),offset=d.labelOffsets[i]!;labels.push({text:'Q'+(i+1),x:at.x+offset[0],y:at.y+offset[1],size:d.labelFontSize,rotation:p.angle});}}
  const gridLines:{a:{x:number;y:number};b:{x:number;y:number}}[]=[],gridDots:{x:number;y:number}[]=[];
  if(d.grid&&radius!==null&&radius>0&&parts.length){const g=d.grid,p=parts[g.partIndex];if(!p)throw Error('Scale partition index outside visible partitions.');const v=polar(0,0,g.offset,p.angle-90),bases=g.ticks.map(t=>polar(cx,cy,radius!*(1+t),p.angle)),tops=bases.map(a=>({x:a.x+v.x,y:a.y+v.y}));for(let i=0;i<bases.length;i++){gridLines.push({a:bases[i]!,b:tops[i]!});gridDots.push(tops[i]!);labels.push({text:g.ticks[i]===0?'0':Math.round(g.ticks[i]!*100)+'%',x:tops[i]!.x,y:tops[i]!.y-g.fontSize*.4,size:g.fontSize,rotation:p.angle});}gridLines.push({a:tops[0]!,b:tops.at(-1)!},{a:bases[0]!,b:bases.at(-1)!});}
  const separators=parts.length>1&&radius!==null?parts.map(p=>({a:polar(cx,cy,radius!*d.innerRatio,p.start),b:polar(cx,cy,radius!,p.start)})):[];
  const deviationMarkers=radius!==null&&radius>0?parts.filter(p=>p.deviationState==='unknown'||p.deviationState==='empty').map(p=>({part:p.id,state:p.deviationState,text:p.deviationState==='unknown'?'?':'∅',...polar(cx,cy,radius!*1.1,p.angle)})):[];
  const points:{x:number;y:number}[]=[];const addCircle=(r:number)=>{points.push({x:cx-r,y:cy-r},{x:cx+r,y:cy+r});};addCircle(radius??d.stateRadius);if(status==='zero'||status==='unknown'||status==='empty')addCircle(d.stateRadius);
  for(const q of arcs){const angles=[q.start,q.end];for(let a=Math.ceil(q.start/90)*90;a<q.end;a+=90)angles.push(a);points.push(...angles.map(a=>polar(cx,cy,q.radius,a)));}for(const l of gridLines)points.push(l.a,l.b);for(const l of labels){const w=l.size*l.text.length*.65,h=l.size*1.25,r=Math.hypot(w/2,h);points.push({x:l.x-r,y:l.y-r},{x:l.x+r,y:l.y+r});}for(const m of deviationMarkers)points.push({x:m.x-d.stateRadius,y:m.y-d.stateRadius},{x:m.x+d.stateRadius,y:m.y+d.stateRadius});
  const pad=Math.max(d.outlineWidth,d.quantileWidth,d.grid?.width??0)/2+3*d.softness+1,left=Math.min(0,...points.map(p=>p.x-pad)),top=Math.min(0,...points.map(p=>p.y-pad)),right=Math.max(d.frame[0],...points.map(p=>p.x+pad)),bottom=Math.max(d.frame[1],...points.map(p=>p.y+pad)),viewBox:[number,number,number,number]=[left,top,right-left,bottom-top];if(!viewBox.every(finite)||arcs.some(q=>!finite(q.radius))||parts.some(p=>!finite(p.start)||!finite(p.end)))throw Error('Input scale causes geometry overflow.');
  return {status,radius,inner:radius===null?null:radius*d.innerRatio,stateMarkerRadius:radius!==null&&radius>0?radius:d.stateRadius,parts,arcs,labels,gridLines,gridDots,separators,deviationMarkers,viewBox};
}
export function tpflowRingFromRecord(base:TpflowRingData,record:TpflowRingRecord|null,options:TpflowRingOptions):TpflowRingData {const d={...structuredClone(base),inputKind:'record' as const,record:structuredClone(record),options:structuredClone(options)};tpflowRingGeometry(d);return d;}
