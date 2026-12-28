import {annularPath} from '../_shared/smartadp.ts';
export interface PredictionProbability{event:string;probability:number}
export interface PredictionRecord{id:string;probabilities:PredictionProbability[]}
export interface PredictionGroup{groupId:string;records:PredictionRecord[]|null}
export interface PredictionOptions{categoryOrder:string[];categoryColors:Record<string,string>;maxAlternativeLevels:number;probabilityThreshold:number;grayRange:[string,string];selectedPath?:string[]}
export interface PredictionNode{id:string;path:string[];event:string;depth:number;population:number;meanProbability:number;start:number;end:number;visible:boolean;color:string}
export interface PredictionDisplaySector{id:string;event:string;depth:number;start:number;end:number;color:string}
export interface PredictionRingsData{inputKind:'display-proxy'|'record';frame:[number,number];center:[number,number];centerRadius:number;rootRadius:number;bandWidth:number;bandGap:number;layerStyles?:{width:number;gap:number}[];startAngle:number;outlineWidth:number;separatorWidth:number;opacity:number;softness:number;boundaryColor:string;emptyColor:string;displayCenterColor:string;displaySectors:PredictionDisplaySector[];record:PredictionGroup|null;options:PredictionOptions|null;reference?:number[];atlasSize?:number[];sourceEvidence?:any}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const text=(v:unknown):v is string=>typeof v==='string'&&!!v.trim();
const rgb=(v:unknown):v is string=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v);
const pair=(v:unknown):v is[number,number]=>Array.isArray(v)&&v.length===2&&v.every(finite);
export function predictionGray(probability:number,range:[string,string]){if(!finite(probability)||probability<0||probability>1||!Array.isArray(range)||range.length!==2||!range.every(rgb))throw Error('概率须为0–1，灰阶端点须为明确RGB');const colors=range.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));return '#'+colors[0]!.map((x,i)=>Math.round(x+(colors[1]![i]!-x)*probability).toString(16).padStart(2,'0')).join('');}
export function predictionHierarchy(group:PredictionGroup,o:PredictionOptions){
 if(!group||!text(group.groupId)||!o||!Array.isArray(o.categoryOrder)||!o.categoryOrder.length||o.categoryOrder.some(e=>!text(e))||new Set(o.categoryOrder).size!==o.categoryOrder.length||!o.categoryColors||typeof o.categoryColors!=='object'||o.categoryOrder.some(e=>!Object.hasOwn(o.categoryColors,e)||!rgb(o.categoryColors[e]))||!Number.isInteger(o.maxAlternativeLevels)||o.maxAlternativeLevels<0||o.maxAlternativeLevels>=o.categoryOrder.length||!finite(o.probabilityThreshold)||o.probabilityThreshold<0||o.probabilityThreshold>1||!Array.isArray(o.grayRange)||o.grayRange.length!==2||!o.grayRange.every(rgb)||o.selectedPath!==undefined&&(!Array.isArray(o.selectedPath)||o.selectedPath.some(e=>!text(e))))throw Error('须明确群体ID、唯一类别顺序/色表、有效替代层数、概率阈值和RGB灰阶');
 const nodes:PredictionNode[]=[];
 if(group.records===null||Array.isArray(group.records)&&group.records.length===0){if(o.selectedPath?.length)throw Error('空或未知群体没有可选分支');return{groupId:group.groupId,status:group.records===null?'unknown' as const:'empty' as const,population:group.records===null?null:0,topEvent:null,centerProbability:null,selected:null,nodes,visibleNodes:nodes};}
 if(!Array.isArray(group.records))throw Error('记录须为数组，整组未知请用null');
 const order=new Map(o.categoryOrder.map((event,i)=>[event,i])),seen=new Set<string>();
 const records=group.records.map(r=>{
  if(!r||!text(r.id)||seen.has(r.id)||!Array.isArray(r.probabilities)||r.probabilities.length!==o.categoryOrder.length)throw Error('记录ID须唯一，每条记录必须给出所有类别的概率');seen.add(r.id);const events=new Set<string>();
  for(const p of r.probabilities){if(!p||!order.has(p.event)||events.has(p.event)||!finite(p.probability)||p.probability<0||p.probability>1)throw Error('事件概率须完整、唯一、有限且在0–1');events.add(p.event);}
  const ranked=[...r.probabilities].sort((a,b)=>b.probability-a.probability||order.get(a.event)!-order.get(b.event)!);if(Math.abs(ranked.reduce((s,p)=>s+p.probability,0)-1)>1e-8)throw Error('每条记录的概率总和须为1，不将任意权重当作概率');return{id:r.id,ranked};
 }).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
 const top=records[0]!.ranked[0]!.event;if(records.some(r=>r.ranked[0]!.event!==top))throw Error('单个glyph须为共享首选事件的群体，请先按首选类别分组');
 const population=records.length;
 function add(rows:typeof records,depth:number,path:string[],start:number,end:number,parentVisible:boolean){
  const event=path[path.length-1]!,meanProbability=rows.reduce((s,r)=>s+r.ranked[depth]!.probability,0)/rows.length,visible=depth===0||parentVisible&&depth<=o.maxAlternativeLevels&&meanProbability>=o.probabilityThreshold;
  nodes.push({id:JSON.stringify(path),path,event,depth,population:rows.length,meanProbability,start,end,visible,color:o.categoryColors[event]!});
  if(depth+1>=o.categoryOrder.length)return;
  const children=new Map<string,typeof records>();for(const row of rows){const key=row.ranked[depth+1]!.event;if(!children.has(key))children.set(key,[]);children.get(key)!.push(row);}
  let offset=start;const keys=o.categoryOrder.filter(e=>children.has(e));for(let i=0;i<keys.length;i++){const key=keys[i]!,child=children.get(key)!,next=i===keys.length-1?end:offset+(end-start)*child.length/rows.length;add(child,depth+1,[...path,key],offset,next,visible);offset=next;}
 }
 add(records,0,[top],0,360,true);const requested=o.selectedPath?.length?JSON.stringify(o.selectedPath):nodes[0]!.id,selected=nodes.find(n=>n.id===requested);if(!selected||!selected.visible)throw Error('选中的预测前缀不存在，或被层数/阈值隐藏');
 return{groupId:group.groupId,status:'observed' as const,population,topEvent:top,centerProbability:selected.meanProbability,selected,nodes,visibleNodes:nodes.filter(n=>n.visible)};
}
function arcPath(d:PredictionRingsData,inner:number,outer:number,start:number,end:number){const a=d.startAngle+start,b=d.startAngle+end;return end-start>=360-1e-9?annularPath(...d.center,outer,inner,a,a+180)+' '+annularPath(...d.center,outer,inner,a+180,b):annularPath(...d.center,outer,inner,a,b);}
export function predictionRingsGeometry(d:PredictionRingsData){
 if(!d||!['display-proxy','record'].includes(d.inputKind)||!pair(d.frame)||d.frame.some(x=>x<=0)||!pair(d.center)||![d.centerRadius,d.rootRadius,d.bandWidth,d.bandGap,d.startAngle,d.outlineWidth,d.separatorWidth,d.opacity,d.softness].every(finite)||d.centerRadius<=0||d.rootRadius<=d.centerRadius||d.bandWidth<=0||Math.min(d.bandGap,d.outlineWidth,d.separatorWidth,d.softness)<0||d.opacity<0||d.opacity>1||![d.boundaryColor,d.emptyColor,d.displayCenterColor].every(rgb))throw Error('预测环画布、圆盘半径、环宽/间隔、边界、透明度或RGB无效');
 if(d.layerStyles!==undefined&&(!Array.isArray(d.layerStyles)||d.layerStyles.some(s=>!s||!finite(s.width)||s.width<=0||!finite(s.gap)||s.gap<0)))throw Error('逐层宽度须为正数，间隔须非负');
 let source:PredictionDisplaySector[],hierarchy:ReturnType<typeof predictionHierarchy>|null=null,centerColor=d.displayCenterColor;
 if(d.inputKind==='record'){
  if(!d.record||!d.options)throw Error('须给出群体记录和明确的预测分层选项，不能借用源图显示估计');hierarchy=predictionHierarchy(d.record,d.options);source=hierarchy.visibleNodes;if(hierarchy.centerProbability!==null)centerColor=predictionGray(hierarchy.centerProbability,d.options.grayRange);else centerColor=d.emptyColor;
 }else{
  if(!Array.isArray(d.displaySectors)||!d.displaySectors.length)throw Error('显示估计须给出首选环和逐层类别区间');source=d.displaySectors;const ids=new Set<string>();
  for(const s of source){if(!s||!text(s.id)||ids.has(s.id)||!text(s.event)||!Number.isInteger(s.depth)||s.depth<0||![s.start,s.end].every(finite)||s.start<0||s.end>360||s.start>=s.end||!rgb(s.color))throw Error('显示分区ID、层数、角度和颜色无效');ids.add(s.id);}
  const roots=source.filter(s=>s.depth===0);if(roots.length!==1||roots[0]!.start!==0||roots[0]!.end!==360)throw Error('首选环须为一个完整类别圆环');
  for(const depth of new Set(source.map(s=>s.depth))){const rows=source.filter(s=>s.depth===depth).sort((a,b)=>a.start-b.start);for(let i=1;i<rows.length;i++)if(rows[i]!.start<rows[i-1]!.end-1e-8)throw Error('同层显示分区不能重叠');}
 }
 const sectors=source.map(s=>{let inner=d.centerRadius,outer=d.rootRadius;for(let level=1;level<=s.depth;level++){const style=d.layerStyles?.[level-1]??{width:d.bandWidth,gap:d.bandGap};inner=outer+style.gap;outer=inner+style.width;}return{...s,inner,outer,path:arcPath(d,inner,outer,s.start,s.end),fullCircle:s.end-s.start>=360-1e-9,meanProbability:'meanProbability'in s?s.meanProbability as number:null,population:'population'in s?s.population as number:null};});
 const radius=Math.max(d.centerRadius,...sectors.map(s=>s.outer))+d.outlineWidth/2+d.softness*3,pad=1,cx=d.center[0],cy=d.center[1],left=Math.min(0,cx-radius-pad),top=Math.min(0,cy-radius-pad),right=Math.max(d.frame[0],cx+radius+pad),bottom=Math.max(d.frame[1],cy+radius+pad);
 return{sectors,centerColor,centerProbability:hierarchy?.centerProbability??null,population:hierarchy?.population??null,status:hierarchy?.status??'display-estimate',nodes:hierarchy?.nodes??[],selected:hierarchy?.selected??null,viewBox:[left,top,right-left,bottom-top]as[number,number,number,number]};
}
export function predictionRingsFromRecord(base:PredictionRingsData,record:PredictionGroup,options:PredictionOptions):PredictionRingsData{predictionHierarchy(record,options);const d={...base,inputKind:'record'as const,record:structuredClone(record),options:structuredClone(options)};predictionRingsGeometry(d);return d;}
