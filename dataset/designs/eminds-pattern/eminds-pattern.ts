import {shareSegments} from '../_shared/baobab.ts';

type Point=[number,number];
export interface EmindsPatternRow{id:string;stages:(string|null)[];count:number|null;score?:number|null}
export interface EmindsPatternRecord{id:string;rows:EmindsPatternRow[]|null}
export interface EmindsSequenceRecord{id:string;sequences:{id:string;stages:(string|null)[]|null;weight:number}[]|null}
export interface EmindsOptions{patternLength:number;stageColors:Record<string,string>;columnWidth:number;columnGap:number;rowGap:number;heightMode:'frequency'|'proportion';pixelsPerCount:number;proportionHeight:number;order:'provided'|'count-desc'|'score-desc';highlightedIds:string[]}
export interface EmindsEmptySlotOutline {
 id:string;
 x:number;
 y:number;
 width:number;
 height:number;
 stroke:string;
 strokeWidth:number;
}
export interface EmindsDisplay{columns:{x:number;width:number;segments:{id:string;from:number;to:number;color:string}[]}[];panel:[number,number,number,number];bookends:{x:number;y:number;width:number;color:string}[];outlines?:EmindsEmptySlotOutline[]}
export interface EmindsData{inputKind:'display-proxy'|'patterns'|'sequences';frame:Point;plotOrigin:Point;display:EmindsDisplay|null;record:EmindsPatternRecord|null;sequenceRecord:EmindsSequenceRecord|null;options:EmindsOptions|null;style:{background:string;panelBackground:string;stroke:string;strokeWidth:number;padding:number;outline:boolean;highlight:string;highlightWidth:number;unknown:string;stateSize:number;bookendTop:string|null;bookendBottom:string|null;bookendGap:number;bookendWidth:number};reference?:[number,number,number,number];atlasSize?:Point;sourceEvidence?:any}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const text=(v:unknown):v is string=>typeof v==='string'&&!!v.trim();
const rgb=(v:unknown):v is string=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
const point=(v:unknown):v is Point=>Array.isArray(v)&&v.length===2&&v.every(finite);
function validateOptions(o:EmindsOptions|null):asserts o is EmindsOptions{
 if(!o||!Number.isSafeInteger(o.patternLength)||o.patternLength<1||!o.stageColors||typeof o.stageColors!=='object'||Array.isArray(o.stageColors)||Object.entries(o.stageColors).some(([id,c])=>!text(id)||!rgb(c))||![o.columnWidth,o.pixelsPerCount,o.proportionHeight].every(v=>finite(v)&&v>0)||![o.columnGap,o.rowGap].every(v=>finite(v)&&v>=0)||!['frequency','proportion'].includes(o.heightMode)||!['provided','count-desc','score-desc'].includes(o.order)||!Array.isArray(o.highlightedIds)||new Set(o.highlightedIds).size!==o.highlightedIds.length||!o.highlightedIds.every(text))throw Error('Invalid pattern length, stage palette, shared frequency scale, proportional height, order or selection');
}
function validateStages(stages:(string|null)[],o:EmindsOptions,checkLength=true){if(!Array.isArray(stages)||checkLength&&(stages.length<1||stages.length>o.patternLength)||stages.some(s=>s!==null&&(!text(s)||!Object.hasOwn(o.stageColors,s))))throw Error('Phase sequence length or category mismatch. Explicitly use null for unknown categories');}
export function emindsCountWindows(s:EmindsSequenceRecord|null,o:EmindsOptions){
 validateOptions(o);let sequenceCount:number|null=null,knownWindowCount=0,knownWindowWeight=0,unknownLengthSequences=0;const rows=new Map<string,EmindsPatternRow>();
 if(s===null||s.sequences===null){if(s!==null&&!text(s.id))throw Error('Invalid sequence set ID');return{record:{id:s?.id??'unknown-collection',rows:null}as EmindsPatternRecord,sequenceCount,windowCount:null,weightedWindowCount:null,knownWindowCount,knownWindowWeight,unknownLengthSequences};}
 if(!text(s.id)||!Array.isArray(s.sequences)||new Set(s.sequences.map(row=>row.id)).size!==s.sequences.length)throw Error('Require unique sequence IDs and explicit set IDs');sequenceCount=s.sequences.length;
 for(const row of s.sequences){
  if(!text(row.id)||!finite(row.weight)||row.weight<0)throw Error('Invalid sequence ID or finite nonnegative weight');if(row.stages===null){if(row.weight>0)unknownLengthSequences++;continue;}validateStages(row.stages,o,false);
  for(let i=0;i+o.patternLength<=row.stages.length;i++){
   const stages=row.stages.slice(i,i+o.patternLength),id=JSON.stringify(stages);let entry=rows.get(id);if(!entry){entry={id,stages,count:0,score:null};rows.set(id,entry);}entry.count!+=row.weight;knownWindowCount++;knownWindowWeight+=row.weight;if(!finite(entry.count)||!finite(knownWindowWeight)||!Number.isSafeInteger(knownWindowCount))throw Error('Window count overflow');
  }
 }
 return{record:{id:s.id,rows:unknownLengthSequences?null:[...rows.values()]}as EmindsPatternRecord,sequenceCount,windowCount:unknownLengthSequences?null:knownWindowCount,weightedWindowCount:unknownLengthSequences?null:knownWindowWeight,knownWindowCount,knownWindowWeight,unknownLengthSequences};
}
export function emindsGeometry(d:EmindsData){
 if(!d||!['display-proxy','patterns','sequences'].includes(d.inputKind)||!point(d.frame)||d.frame.some(x=>x<=0)||!point(d.plotOrigin)||!d.style)throw Error('Invalid EMINDS frame or data source');const s=d.style;
 if(![s.background,s.panelBackground,s.stroke,s.highlight,s.unknown].every(rgb)||[s.bookendTop,s.bookendBottom].some(c=>c!==null&&!rgb(c))||![s.strokeWidth,s.highlightWidth,s.stateSize,s.bookendWidth].every(v=>finite(v)&&v>0)||![s.padding,s.bookendGap].every(v=>finite(v)&&v>=0)||typeof s.outline!=='boolean')throw Error('Invalid EMINDS style');
 type Cell={id:string;patternId:string|null;stage:string|null;column:number;x:number;y:number;width:number;height:number;fill:string;unknown:boolean};
 const cells:Cell[]=[],rows:{id:string;y:number;height:number;count:number;stages:(string|null)[];score:number|null}[]=[],highlights:{id:string;x:number;y:number;width:number;height:number}[]=[],bookends:{x:number;y:number;width:number;color:string}[]=[];
 const outlines:EmindsEmptySlotOutline[]=[];
 let minX=0,minY=0,maxX=d.frame[0],maxY=d.frame[1];
 let panel:[number,number,number,number]=[d.plotOrigin[0]-s.padding,d.plotOrigin[1]-s.padding,s.padding*2,s.padding*2],status:'display-estimate'|'observed'|'partial'|'unknown'|'empty'|'zero'='display-estimate',totalCount:number|null=null,knownCount:number|null=null,rowCount:number|null=null,coloredHeight:number|null=null,dataHeight:number|null=null,marker:string|null=null,recordId:string|null=null,unknownStageCells:number|null=null,displayColumnCount:number=0;
 let sequenceStatistics:ReturnType<typeof emindsCountWindows>|null=null;
 if(d.inputKind==='display-proxy'){
  const p=d.display;if(d.record!==null||d.sequenceRecord!==null||d.options!==null||!p||!Array.isArray(p.columns)||!Array.isArray(p.panel)||p.panel.length!==4||!p.panel.every(finite)||p.panel[2]<0||p.panel[3]<0||!Array.isArray(p.bookends))throw Error('Do not mix display measurements and original scientific records');panel=[...p.panel];displayColumnCount=p.columns.length;
  p.columns.forEach((c,i)=>{if(!finite(c.x)||!finite(c.width)||c.width<=0||!Array.isArray(c.segments)||new Set(c.segments.map(v=>v.id)).size!==c.segments.length)throw Error('Invalid display column size or cell ID');const sorted=[...c.segments].sort((a,b)=>a.from-b.from);for(let j=0;j<sorted.length;j++){const v=sorted[j]!;if(!text(v.id)||!finite(v.from)||!finite(v.to)||v.to<=v.from||!rgb(v.color)||j>0&&v.from<sorted[j-1]!.to)throw Error('Color patches must be finite and nonoverlapping with positive height and RGB');cells.push({id:JSON.stringify([i,v.id]),patternId:null,stage:null,column:i,x:c.x,y:v.from,width:c.width,height:v.to-v.from,fill:v.color,unknown:false});}});
  for(const b of p.bookends){if(!finite(b.x)||!finite(b.y)||!finite(b.width)||b.width<=0||!rgb(b.color))throw Error('Invalid displayed boundary mark');bookends.push({...b});}
  if(p.outlines!==undefined){
   if(!Array.isArray(p.outlines))throw Error('Empty slot outlines must be an array');
   const ids=new Set<string>();
   for(const outline of p.outlines){
    if(!outline||!text(outline.id)||ids.has(outline.id)||!finite(outline.x)||!finite(outline.y)
      ||!finite(outline.width)||outline.width<=0||!finite(outline.height)||outline.height<=0
      ||!rgb(outline.stroke)||!finite(outline.strokeWidth)||outline.strokeWidth<0)throw Error('Invalid empty slot outline dimensions, color, width or ID');
    const {id,x,y,width,height,stroke,strokeWidth}=outline;
    const half=strokeWidth/2;
    const left=x-half,top=y-half,right=x+width+half,bottom=y+height+half;
    if(![left,top,right,bottom].every(finite))throw Error('Empty slot outline geometry overflow');
    ids.add(id);
    outlines.push({id,x,y,width,height,stroke,strokeWidth});
    minX=Math.min(minX,left);
    minY=Math.min(minY,top);
    maxX=Math.max(maxX,right);
    maxY=Math.max(maxY,bottom);
   }
  }
 }else{
  validateOptions(d.options);if(d.display!==null)throw Error('New records cannot reuse source display rectangles');const o=d.options;displayColumnCount=o.patternLength;let r:EmindsPatternRecord|null;
  if(d.inputKind==='sequences'){if(d.record!==null)throw Error('Sequence mode excludes separate frequency tables');sequenceStatistics=emindsCountWindows(d.sequenceRecord,o);r=d.sequenceRecord===null?null:sequenceStatistics.record;}else{if(d.sequenceRecord!==null)throw Error('Frequency mode cannot include sequences');r=d.record;}
  if(r!==null&&!text(r.id))throw Error('Specify node IDs explicitly');recordId=r?.id??null;const rs=r?.rows??null;const dataWidth=o.patternLength*o.columnWidth+(o.patternLength-1)*o.columnGap;
  panel=[d.plotOrigin[0]-s.padding,d.plotOrigin[1]-s.padding,dataWidth+2*s.padding,2*s.padding];
  if(rs===null){status='unknown';marker='?';}else{
   if(!Array.isArray(rs)||new Set(rs.map(row=>row.id)).size!==rs.length)throw Error('Pattern row IDs must be unique');rowCount=rs.length;knownCount=0;unknownStageCells=0;
   for(const row of rs){if(!text(row.id)||row.count!==null&&(!finite(row.count)||row.count<0)||row.score!==undefined&&row.score!==null&&!finite(row.score))throw Error('Invalid pattern ID, frequency or explicit score');validateStages(row.stages,o);if(row.count!==null)knownCount+=row.count;unknownStageCells+=row.stages.filter(s=>s===null).length;}
   if(!finite(knownCount))throw Error('Total frequency overflow');if(o.highlightedIds.some(id=>!rs.some(row=>row.id===id)))throw Error('Highlight must match the current pattern ID');
   if(!rs.length){status='empty';totalCount=0;coloredHeight=0;dataHeight=0;marker='∅';}
   else if(rs.some(row=>row.count===null)){status='unknown';marker='?';}
   else{
    totalCount=knownCount;
    if(totalCount===0){status='zero';coloredHeight=0;dataHeight=0;marker='0';}else{
     const ordered=rs.map((row,index)=>({row,index}));ordered.sort((a,b)=>o.order==='count-desc'?(b.row.count!-a.row.count!)||a.index-b.index:o.order==='score-desc'?(a.row.score==null?b.row.score==null?0:1:b.row.score==null?-1:b.row.score-a.row.score)||a.index-b.index:a.index-b.index);const positive=ordered.filter(e=>e.row.count!>0);
     coloredHeight=o.heightMode==='frequency'?totalCount*o.pixelsPerCount:o.proportionHeight;if(!finite(coloredHeight)||coloredHeight<=0)throw Error('Frequency to height mapping overflow or underflow');const weights=positive.map(e=>e.row.count!);if(weights.some(v=>(v/totalCount!)===0))throw Error('A positive frequency fraction underflowed and cannot be silently dropped');const segments=shareSegments(weights,coloredHeight);
     if(segments.length!==positive.length||segments.some(v=>!finite(v.x)||!finite(v.width)||v.width<=0))throw Error('Frequency layout lost positive mass');
     segments.forEach((segment,i)=>{const row=positive[i]!.row,y=d.plotOrigin[1]+segment.x+i*o.rowGap,height=segment.width;rows.push({id:row.id,y,height,count:row.count!,stages:[...row.stages],score:row.score??null});row.stages.forEach((stage,j)=>cells.push({id:JSON.stringify([row.id,j]),patternId:row.id,stage,column:j,x:d.plotOrigin[0]+j*(o.columnWidth+o.columnGap),y,width:o.columnWidth,height,fill:stage===null?s.unknown:o.stageColors[stage]!,unknown:stage===null}));if(o.highlightedIds.includes(row.id))highlights.push({id:row.id,x:d.plotOrigin[0],y,width:dataWidth,height});});
     dataHeight=coloredHeight+(positive.length-1)*o.rowGap;panel[3]=dataHeight+2*s.padding;status=cells.some(c=>c.unknown)?'partial':'observed';
    }
   }
  }
  for(const[at,color]of[['top',s.bookendTop],['bottom',s.bookendBottom]]as const)if(color!==null)bookends.push({x:panel[0],y:at==='top'?panel[1]-s.bookendGap:panel[1]+panel[3]+s.bookendGap,width:panel[2],color});
 }
 const markerPosition:Point=[panel[0]+panel[2]/2,panel[1]+panel[3]/2+s.stateSize*.3];
 const extents=[panel,...cells.map(c=>[c.x,c.y,c.width,c.height]),...highlights.map(c=>[c.x-s.highlightWidth,c.y-s.highlightWidth,c.width+2*s.highlightWidth,c.height+2*s.highlightWidth]),...bookends.map(b=>[b.x,b.y-s.bookendWidth/2,b.width,s.bookendWidth])];if(marker)extents.push([markerPosition[0]-s.stateSize/2,markerPosition[1]-s.stateSize,s.stateSize,s.stateSize*1.2]);
 if(extents.some(r=>!r.every(finite)||!finite(r[0]!+r[2]!)||!finite(r[1]!+r[3]!)))throw Error('Rectangle geometry overflow');if(d.inputKind!=='display-proxy')for(const[x,y,w,h]of extents){minX=Math.min(minX,x!-2*s.strokeWidth);minY=Math.min(minY,y!-2*s.strokeWidth);maxX=Math.max(maxX,x!+w!+2*s.strokeWidth);maxY=Math.max(maxY,y!+h!+2*s.strokeWidth);}
 if(![minX,minY,maxX,maxY,maxX-minX,maxY-minY].every(finite))throw Error('Canvas overflow');return{status,recordId,totalCount,knownCount,rowCount,unknownStageCells,coloredHeight,dataHeight,rows,cells,panel,bookends,outlines,highlights,displayColumnCount,sequenceStatistics,marker,markerPosition,viewBox:[minX,minY,maxX-minX,maxY-minY]as[number,number,number,number]};
}
export function emindsFromPatterns(base:EmindsData,record:EmindsPatternRecord|null,options:EmindsOptions){
 const d=structuredClone(base);
 delete d.reference;
 delete d.atlasSize;
 delete d.sourceEvidence;
 d.inputKind='patterns';d.display=null;d.record=structuredClone(record);d.sequenceRecord=null;d.options=structuredClone(options);
 emindsGeometry(d);
 return d;
}
export function emindsFromSequences(base:EmindsData,sequenceRecord:EmindsSequenceRecord|null,options:EmindsOptions){
 const d=structuredClone(base);
 delete d.reference;
 delete d.atlasSize;
 delete d.sourceEvidence;
 d.inputKind='sequences';d.display=null;d.record=null;d.sequenceRecord=structuredClone(sequenceRecord);d.options=structuredClone(options);
 emindsGeometry(d);
 return d;
}
