type Pair=[number,number];
export interface VasabiAction{id:string;group:string}
export interface VasabiTaskRecord{task:string;actions:(VasabiAction&{probability:number})[];frequencies:Pair}
export interface VasabiTaskOptions{threshold:number;topK:number;order:'probability'|'input';frequencyDomain:Pair}
export interface VasabiTaskData{inputKind:'display-proxy'|'record';frame:Pair;origin:Pair;cellSize:number;actions:VasabiAction[];frequencies:Pair;barSpan:number;barGap?:number;barHeightRatios:Pair;barColors:[string,string];palette:Record<string,string>;label:null|{text:string;offset:Pair;size:number;color:string;family:string};record:VasabiTaskRecord|null;options:VasabiTaskOptions|null;reference?:[number,number,number,number];atlasSize?:Pair;sourceEvidence?:any}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const pair=(v:unknown):v is Pair=>Array.isArray(v)&&v.length===2&&v.every(finite);
const color=(v:unknown)=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v);
function actionsValid(a:unknown,palette:Record<string,string>):asserts a is VasabiAction[]{if(!Array.isArray(a)||a.some(v=>!v||typeof v.id!=='string'||!v.id.trim()||typeof v.group!=='string'||!Object.hasOwn(palette,v.group))||new Set(a.map(v=>v.id)).size!==a.length)throw Error('Actions require unique IDs, explicit groups and matching colors');}
function derive(record:VasabiTaskRecord|null,o:VasabiTaskOptions|null,palette:Record<string,string>){
 if(!record||!o||typeof record.task!=='string'||!record.task.trim()||!pair(record.frequencies)||record.frequencies.some(v=>v<0))throw Error('Specify task name, action probabilities and both frequencies. Missing values are not zeros');
 if(!finite(o.threshold)||o.threshold<0||o.threshold>1||!Number.isSafeInteger(o.topK)||o.topK<1||!['probability','input'].includes(o.order)||!pair(o.frequencyDomain)||o.frequencyDomain[0]!==0||o.frequencyDomain[1]<=0)throw Error('Use a threshold in 0–1, a positive integer topK, explicit order and a frequency domain starting at zero');
 actionsValid(record.actions,palette);if(record.actions.some(a=>!finite(a.probability)||a.probability<0||a.probability>1)||record.actions.reduce((s,a)=>s+a.probability,0)>1+1e-10)throw Error('Action probabilities must lie in 0–1 and sum to at most 1');
 const selected=record.actions.filter(a=>a.probability>=o.threshold);if(o.order==='probability')selected.sort((a,b)=>b.probability-a.probability||(a.id<b.id?-1:a.id>b.id?1:0));
 const frequencies=record.frequencies.map(v=>v/o.frequencyDomain[1])as Pair;if(frequencies.some(v=>!finite(v)||v>1))throw Error('Frequency outside the specified domain. No automatic scaling or clipping');
 return{actions:selected.slice(0,o.topK).map(({id,group})=>({id,group})),frequencies};
}
export function vasabiTaskFromRecord(base:VasabiTaskData,record:VasabiTaskRecord,options:VasabiTaskOptions):VasabiTaskData{
 const d:VasabiTaskData={...base,inputKind:'record',record:structuredClone(record),options:structuredClone(options),label:base.label?{...base.label,text:record.task}:{text:record.task,offset:[2,base.cellSize*.76],size:base.cellSize*.7,color:'#555555',family:'Arial'}};vasabiTaskGeometry(d);return d;
}
export function vasabiTaskGeometry(d:VasabiTaskData){
 if(!d||!['display-proxy','record'].includes(d.inputKind)||!pair(d.frame)||d.frame.some(v=>v<=0)||!pair(d.origin)||!finite(d.cellSize)||d.cellSize<=0||!finite(d.barSpan)||d.barSpan<0||!pair(d.barHeightRatios)||d.barHeightRatios.some(v=>v<0||v>1)||!Array.isArray(d.barColors)||d.barColors.length!==2||!d.barColors.every(color)||!d.palette||typeof d.palette!=='object'||Array.isArray(d.palette)||!Object.values(d.palette).every(color))throw Error('Invalid canvas, equal-width squares, bar length or color parameters');
 const raw=d.inputKind==='record'?derive(d.record,d.options,d.palette):null,actions=raw?.actions??d.actions,frequencies=raw?.frequencies??d.frequencies;actionsValid(actions,d.palette);if(!pair(frequencies)||frequencies.some(v=>v<0||v>1))throw Error('Both frequencies are required in 0–1');
 const[x,y]=d.origin,s=d.cellSize,cells=actions.map((a,i)=>({...a,x:x+i*s,y,width:s,height:s,fill:d.palette[a.group]!}));
 const gap=d.barGap??0;if(!finite(gap)||gap<0)throw Error('Frequency bar and action block gap must be finite and nonnegative');const bars=frequencies.map((v,i)=>({index:i,x:x-gap-v*d.barSpan,y:y+(s-s*d.barHeightRatios[i]!)/2,width:v*d.barSpan,height:s*d.barHeightRatios[i]!,fill:d.barColors[i]!}));
 const label=d.label?{...d.label,text:raw?d.record!.task:d.label.text}:null;
 if(d.label!==null&&(!label||typeof label.text!=='string'||!label.text.trim()||!pair(label.offset)||!finite(label.size)||label.size<=0||!color(label.color)||typeof label.family!=='string'||!label.family.trim()))throw Error('Invalid task ID or font parameters');
 const bounds=[0,0,d.frame[0],d.frame[1]];for(const r of[...cells,...bars]){if(![r.x,r.y,r.width,r.height,r.x+r.width,r.y+r.height].every(finite))throw Error('Geometry overflow');bounds[0]=Math.min(bounds[0]!,r.x-1);bounds[1]=Math.min(bounds[1]!,r.y-1);bounds[2]=Math.max(bounds[2]!,r.x+r.width+1);bounds[3]=Math.max(bounds[3]!,r.y+r.height+1);}
 if(label){const lx=x+label.offset[0],ly=y+label.offset[1];bounds[0]=Math.min(bounds[0]!,lx-1);bounds[1]=Math.min(bounds[1]!,ly-label.size*1.05-1);bounds[2]=Math.max(bounds[2]!,lx+label.text.length*label.size*.8+1);bounds[3]=Math.max(bounds[3]!,ly+label.size*.25+1);}
 const viewBox=[bounds[0]!,bounds[1]!,bounds[2]!-bounds[0]!,bounds[3]!-bounds[1]!]as[number,number,number,number];if(!viewBox.every(finite))throw Error('Canvas calculation overflow');return{cells,bars,paintBars:[bars[1]!,bars[0]!],label:label?{...label,x:x+label.offset[0],y:y+label.offset[1]}:null,empty:cells.length===0,viewBox};
}
