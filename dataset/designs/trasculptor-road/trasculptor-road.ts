import{valueBar}from'../_shared/value-delta.ts';import{agentVisColor}from'../_shared/agent-vis.ts';
type P=[number,number];export interface RoadRecord{capacity:number|null;volume:number|null;freeFlowTime:number|null;travelTime:number|null;originalTravelTime:number|null}
export interface RoadScales{capacity:number;delay:number;change:number}
export interface RoadGlyphData{inputKind:'display-estimate'|'road-data';layout:'road'|'bars';stage:'capacity'|'status';frame:P;cell:[number,number,number,number];capacityWidth:number;barBaseline:number;timeBar:P;volumeBar:P;referenceLine:P;referenceHeight:number;referenceStroke:number;capacity:number|null;volume:number|null;delay:number|null;change:number|null;scales:RoadScales;colorBackground:boolean;empty:boolean;palette:Record<'capacity'|'volume'|'bars'|'reference'|'improve'|'worsen'|'neutral',string>;record:RoadRecord|null;statistics:any;reference?:[number,number,number,number];atlasSize?:P;sourceEvidence?:any}
const finite=(v:number)=>{if(typeof v!=='number'||!Number.isFinite(v))throw Error('Enter a finite value. Use null for unknown');};const pair=(v:P)=>{if(!Array.isArray(v)||v.length!==2)throw Error('Provide a two-dimensional value');v.forEach(finite);};const metric=(v:number|null,nonnegative=false)=>{if(v!==null){finite(v);if(nonnegative&&v<0)throw Error('Capacity, flow and actual time must be nonnegative');}};const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function scaleValid(s:RoadScales){if(!s)throw Error('Specify capacity, latency and change ranges');for(const k of['capacity','delay','change']as const){finite(s[k]);if(s[k]<=0)throw Error('Scale reference must be positive');}}
function validate(d:RoadGlyphData){
 if(!d||!['display-estimate','road-data'].includes(d.inputKind)||!['road','bars'].includes(d.layout)||!['capacity','status'].includes(d.stage))throw Error('Invalid road glyph mode');[d.frame,d.timeBar,d.volumeBar,d.referenceLine].forEach(pair);if(!Array.isArray(d.cell)||d.cell.length!==4)throw Error('Plot area requires a four-tuple');d.cell.forEach(finite);[d.capacityWidth,d.barBaseline,d.referenceHeight,d.referenceStroke].forEach(finite);
 if(d.frame.some(v=>v<=0)||d.cell[2]<=0||d.cell[3]<=0||d.capacityWidth<=0||d.referenceHeight<=0||d.referenceStroke<=0||d.timeBar[1]<=0||d.volumeBar[1]<=0||d.referenceLine[1]<=d.referenceLine[0])throw Error('Canvas and display dimensions must be positive');if(typeof d.empty!=='boolean'||typeof d.colorBackground!=='boolean')throw Error('Display flag must be Boolean');metric(d.capacity,true);metric(d.volume,true);metric(d.delay);metric(d.change);scaleValid(d.scales);
 for(const k of['capacity','volume','bars','reference','improve','worsen','neutral']as const)if(!/^#[\da-f]{6}$/i.test(d.palette?.[k]))throw Error('Colors must use #RRGGBB');
}
export function roadGeometry(d:RoadGlyphData){
 validate(d);const rects:{x:number;y:number;width:number;height:number;fill:string;role:string}[]=[],lines:{x1:number;y1:number;x2:number;y2:number;stroke:string;width:number;role:string}[]=[],unknown:P[]=[],support:P[]=[];const[x,y,w,h]=d.cell,cx=x+w/2,cap=d.capacity===null?null:d.capacity/d.scales.capacity,flow=d.volume===null?null:d.volume/d.scales.capacity,saved=d.delay===null?null:1-clamp(d.delay/d.scales.delay),colored=d.colorBackground&&d.stage==='status',fraction=d.change===null?.5:clamp(.5+.5*d.change/d.scales.change),background=colored?agentVisColor([{at:0,color:d.palette.improve},{at:.5,color:d.palette.neutral},{at:1,color:d.palette.worsen}],fraction):d.palette.neutral;
 const rect=(xx:number,yy:number,width:number,height:number,fill:string,role:string)=>{[xx,yy,width,height].forEach(finite);rects.push({x:xx,y:yy,width,height,fill,role});support.push([xx,yy],[xx+width,yy+height]);};const line=(x1:number,y1:number,x2:number,y2:number,stroke:string,width:number,role:string)=>{[x1,y1,x2,y2].forEach(finite);lines.push({x1,y1,x2,y2,stroke,width,role});support.push([Math.min(x1,x2)-width/2,Math.min(y1,y2)-width/2],[Math.max(x1,x2)+width/2,Math.max(y1,y2)+width/2]);};const mark=(p:P)=>{unknown.push(p);support.push([p[0]-10,p[1]-10],[p[0]+10,p[1]+10]);};
 if(!d.empty){
  if(colored){rect(x,y,w,h,background,'background');if(d.change===null)mark([x+w-12,y+18]);}
  if(d.layout==='road'){
   if(cap===null)mark([cx,y+h*.8]);else rect(cx-cap*d.capacityWidth/2,y,cap*d.capacityWidth,h,d.palette.capacity,'capacity');
   if(d.stage==='status'){
    if(flow===null)mark([cx,y+h*.25]);else if(saved!==null)rect(cx-flow*d.capacityWidth/2,y,flow*d.capacityWidth,h*saved,d.palette.volume,'volume');
    else line(cx-flow*d.capacityWidth/2,y,cx+flow*d.capacityWidth/2,y,d.palette.volume,d.referenceStroke,'known-flow-width');
    if(saved===null)mark([cx,y+h*.5]);
   }
  }else{
   if(cap===null)mark([d.volumeBar[0]+d.volumeBar[1]/2,d.barBaseline-d.referenceHeight]);else{const yy=d.barBaseline-cap*d.referenceHeight;line(d.referenceLine[0],yy,d.referenceLine[1],yy,d.palette.reference,d.referenceStroke,'capacity');}
   if(d.stage==='status'){
    if(saved===null)mark([d.timeBar[0]+d.timeBar[1]/2,d.barBaseline-h*.5]);else{const b=valueBar(saved,d.barBaseline,h);rect(d.timeBar[0],b.y,d.timeBar[1],b.height,d.palette.bars,'time');}
    if(flow===null)mark([d.volumeBar[0]+d.volumeBar[1]/2,d.barBaseline-h*.5]);else{const b=valueBar(flow,d.barBaseline,d.referenceHeight);rect(d.volumeBar[0],b.y,d.volumeBar[1],b.height,d.palette.bars,'volume');}
   }
  }
 }
 const l=Math.min(0,...support.map(p=>p[0]-1)),t=Math.min(0,...support.map(p=>p[1]-1)),r=Math.max(d.frame[0],...support.map(p=>p[0]+1)),b=Math.max(d.frame[1],...support.map(p=>p[1]+1)),bounds:[number,number,number,number]=[l,t,r-l,b-t];return{rects,lines,unknown,bounds,viewBox:bounds.join(' '),background,savedFraction:saved,utilization:d.capacity!==null&&d.capacity>0&&d.volume!==null?d.volume/d.capacity:null,status:d.empty?'empty':unknown.length?'unknown':'ready'};
}
export function roadFromRecord(base:RoadGlyphData,record:RoadRecord|null,scales:RoadScales):RoadGlyphData{
 validate(base);scaleValid(scales);const d=structuredClone(base);d.inputKind='road-data';d.record=record===null?null:structuredClone(record);d.scales=structuredClone(scales);d.empty=record===null;d.capacity=d.volume=d.delay=d.change=null;d.statistics=null;if(record===null)return d;
 for(const v of[record.capacity,record.volume,record.freeFlowTime,record.travelTime,record.originalTravelTime])metric(v,true);d.capacity=record.capacity;d.volume=record.volume;d.delay=record.travelTime!==null&&record.freeFlowTime!==null?record.travelTime-record.freeFlowTime:null;d.change=record.travelTime!==null&&record.originalTravelTime!==null?record.travelTime-record.originalTravelTime:null;d.statistics={delayClipped:d.delay!==null&&(d.delay<0||d.delay>scales.delay),changeClipped:d.change!==null&&Math.abs(d.change)>scales.change,capacityReference:scales.capacity,delayReference:scales.delay,changeReference:scales.change};roadGeometry(d);return d;
}
