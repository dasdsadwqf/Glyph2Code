import{polar}from'../_shared/smartadp.ts';
type Pair=readonly[number,number];
export interface MetricsRecord{groupID:string;categories:string[];members:{id:string;counts:number[]}[];referenceTotals?:number[];level?:'aggregate'|'members';}
export interface MetricsOptions{transform:'ln'|'linear'|'log1p';domain:Pair;}
export interface MetricsLabel{lines:string[];position:Pair;align:'start'|'middle'|'end';fontSize:number;lineHeight:number;}
export interface MetricsData{
 mode:'dandelion'|'radar';inputKind:'display-proxy'|'counts';frame:Pair;center:Pair;radius:number;verticalRatio:number;startAngle:number;
 categories:string[];values:number[];bands:{id:string;fractions:number[];color:string}[];groupID:string;color:string;lightColor:string;
 background:string;backgroundRadius:number;backgroundCenter?:Pair;markerRadius:number;lineColor:string;lineWidth:number;border:string;borderWidth:number;
 coreRadius:number;coreBorder:string;coreWidth:number;coreColor?:string;centerFontSize:number;fontFamily:string;labelColor:string;labels:MetricsLabel[];
 record:MetricsRecord|null;options:MetricsOptions|null;contextProfiles?:{values:number[];color:string}[];highlightBoundaries?:number[];
 reference?:readonly[number,number,number,number];atlasSize?:Pair;
}
// ASCII advance widths measured from the installed fonts with Pillow/FreeType; used only for viewport bounds.
const fontAdvances:Record<string,Record<string,number>>={"Calibri":{" ":0.22608,"!":0.32569,"\"":0.40087,"#":0.49805,"$":0.50684,"%":0.71484,"&":0.68212,"'":0.2207,"(":0.30322,")":0.30322,"*":0.49805,"+":0.49805,",":0.24952,"-":0.30616,".":0.25244,"/":0.38623,"0":0.50684,"1":0.50684,"2":0.50684,"3":0.50684,"4":0.50684,"5":0.50684,"6":0.50684,"7":0.50684,"8":0.50684,"9":0.50684,":":0.26758,";":0.26758,"<":0.49805,"=":0.49805,">":0.49805,"?":0.46337,"@":0.89405,"A":0.57861,"B":0.54395,"C":0.5332,"D":0.61523,"E":0.48828,"F":0.45947,"G":0.63086,"H":0.62305,"I":0.25195,"J":0.31884,"K":0.51953,"L":0.42041,"M":0.85498,"N":0.64552,"O":0.66211,"P":0.51661,"Q":0.67286,"R":0.54297,"S":0.45947,"T":0.48731,"U":0.64161,"V":0.56739,"W":0.88966,"X":0.51905,"Y":0.48731,"Z":0.46827,"[":0.30664,"\\":0.38623,"]":0.30664,"^":0.49805,"_":0.49805,"`":0.29102,"a":0.479,"b":0.52539,"c":0.42286,"d":0.52539,"e":0.49756,"f":0.30517,"g":0.4707,"h":0.52539,"i":0.2295,"j":0.23927,"k":0.45459,"l":0.2295,"m":0.79883,"n":0.52539,"o":0.52734,"p":0.52539,"q":0.52539,"r":0.34864,"s":0.39111,"t":0.33497,"u":0.52539,"v":0.45166,"w":0.71484,"x":0.43311,"y":0.45264,"z":0.39502,"{":0.31445,"|":0.46045,"}":0.31445,"~":0.49805},"Arial":{" ":0.27783,"!":0.27783,"\"":0.35498,"#":0.55616,"$":0.55616,"%":0.88916,"&":0.667,"'":0.19092,"(":0.33302,")":0.33302,"*":0.38916,"+":0.58398,",":0.27783,"-":0.33302,".":0.27783,"/":0.27783,"0":0.55616,"1":0.55616,"2":0.55616,"3":0.55616,"4":0.55616,"5":0.55616,"6":0.55616,"7":0.55616,"8":0.55616,"9":0.55616,":":0.27783,";":0.27783,"<":0.58398,"=":0.58398,">":0.58398,"?":0.55616,"@":1.01514,"A":0.667,"B":0.667,"C":0.72217,"D":0.72217,"E":0.667,"F":0.61084,"G":0.77783,"H":0.72217,"I":0.27783,"J":0.5,"K":0.667,"L":0.55616,"M":0.83302,"N":0.72217,"O":0.77783,"P":0.667,"Q":0.77783,"R":0.72217,"S":0.667,"T":0.61084,"U":0.72217,"V":0.667,"W":0.94384,"X":0.667,"Y":0.667,"Z":0.61084,"[":0.27783,"\\":0.27783,"]":0.27783,"^":0.46923,"_":0.55616,"`":0.33302,"a":0.55616,"b":0.55616,"c":0.5,"d":0.55616,"e":0.55616,"f":0.27783,"g":0.55616,"h":0.55616,"i":0.22217,"j":0.22217,"k":0.5,"l":0.22217,"m":0.83302,"n":0.55616,"o":0.55616,"p":0.55616,"q":0.55616,"r":0.33302,"s":0.5,"t":0.27783,"u":0.55616,"v":0.5,"w":0.72217,"x":0.5,"y":0.5,"z":0.5,"{":0.33398,"|":0.25977,"}":0.33398,"~":0.58398}};
function textWidth(text:string,size:number,family:string){const a=fontAdvances[family];return size*(.12+Array.from(text).reduce((sum,c)=>sum+(a?.[c]??(c.charCodeAt(0)>127?1.05:/[il.,! :;]/.test(c)?.32:/[MW@%]/.test(c)?.98:.76)),0));}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const color=(c:unknown)=>{if(typeof c!=='string'||!/^#[\da-f]{6}$/i.test(c))throw Error('Specify six-digit colors');};
function checkCategories(c:unknown):asserts c is string[]{if(!Array.isArray(c)||c.length<3||c.some(v=>typeof v!=='string'||!v.trim())||new Set(c).size!==c.length)throw Error('At least three distinct nonempty categories');}
const unit=(v:unknown)=>finite(v)&&v>=0&&v<=1;
function countData(record:MetricsRecord|null,options:MetricsOptions|null){
 if(!record||!options||!['ln','linear','log1p'].includes(options.transform)||!Array.isArray(options.domain)||options.domain.length!==2||!options.domain.every(finite)||options.domain[1]<=options.domain[0])throw Error('Supply member counts, an explicit transform and a domain');
 checkCategories(record.categories);const n=record.categories.length;
 if(record.level!==undefined&&!['aggregate','members'].includes(record.level))throw Error('Specify the counting level');
 if(typeof record.groupID!=='string'||!Array.isArray(record.members)||record.members.some(m=>!m||typeof m.id!=='string'||!Array.isArray(m.counts)||m.counts.length!==n||m.counts.some(v=>!Number.isSafeInteger(v)||v<0))||new Set(record.members.map(m=>m.id)).size!==record.members.length)throw Error('Each member needs a unique ID and complete nonnegative integer counts. Missing counts cannot be treated as zero');
 const totals=record.categories.map((_,j)=>record.members.reduce((a,m)=>a+m.counts[j]!,0));if(totals.some(v=>!Number.isSafeInteger(v)))throw Error('Cumulative count exceeds the safe integer range');
 const normalize=(v:number)=>{const t=options.transform==='linear'?v:options.transform==='log1p'?Math.log1p(v):v===0?0:Math.log(v);const x=(t-options.domain[0])/(options.domain[1]-options.domain[0]);if(!unit(x))throw Error('Transformed count outside explicit domain. No clipping or automatic scaling');return x;};
 const values=totals.map(normalize),running=Array(n).fill(0)as number[];
 const cumulative=record.members.map(m=>m.counts.map((v,j)=>{running[j]!+=v;return totals[j]===0?0:running[j]!/totals[j]!;}));
 let reference:number[]|null=null;
 if(record.referenceTotals!==undefined){if(!Array.isArray(record.referenceTotals)||record.referenceTotals.length!==n||record.referenceTotals.some((v,i)=>!Number.isSafeInteger(v)||v<totals[i]!))throw Error('Parent reference counts must be complete and at least as large as this group');reference=record.referenceTotals.map(normalize);}
 return{values,cumulative,totals,reference};
}
export function metricsGeometry(d:MetricsData){
 if(!d||!['dandelion','radar'].includes(d.mode)||!['display-proxy','counts'].includes(d.inputKind))throw Error('Choose a dandelion or stacked radar chart and the input type');
 for(const p of[d.frame,d.center,d.backgroundCenter??d.center])if(!Array.isArray(p)||p.length!==2||!p.every(finite))throw Error('Invalid display position');
 if(![d.radius,d.verticalRatio,d.startAngle,d.backgroundRadius,d.markerRadius,d.lineWidth,d.borderWidth,d.coreRadius,d.coreWidth,d.centerFontSize].every(finite)||d.frame.some(v=>v<=0)||d.radius<=0||d.verticalRatio<=0||[d.backgroundRadius,d.markerRadius,d.lineWidth,d.borderWidth,d.coreRadius,d.coreWidth,d.centerFontSize].some(v=>v<0))throw Error('Invalid dimensions, ratio or stroke width');
 for(const c of[d.color,d.lightColor,d.background,d.lineColor,d.border,d.coreBorder,d.labelColor])color(c);
 if(d.coreColor!==undefined)color(d.coreColor);
 const raw=d.inputKind==='counts'?countData(d.record,d.options):null,categories=raw?d.record!.categories:d.categories;checkCategories(categories);const n=categories.length,values=raw?.values??d.values;
 if(raw&&d.mode==='radar'&&d.record!.level==='aggregate')throw Error('Group totals alone cannot reconstruct individual contributions');
 if(!Array.isArray(values)||values.length!==n||values.some(v=>!unit(v)))throw Error('Require complete 0–1 values per axis. Never replace unknowns with zero');
 let cumulative:number[][],bandColors:string[],ids:string[];
 if(raw){cumulative=raw.cumulative;bandColors=cumulative.map((_,i)=>i%2?d.lightColor:d.color);ids=d.record!.members.map(m=>m.id);}
 else{if(!Array.isArray(d.bands))throw Error('Contribution layers require an explicit array');cumulative=d.bands.map(b=>b.fractions);bandColors=d.bands.map(b=>b.color);ids=d.bands.map(b=>b.id);}
 for(let i=0;i<cumulative.length;i++){const row=cumulative[i]!;color(bandColors[i]);if(!Array.isArray(row)||row.length!==n||row.some((v,j)=>!unit(v)||(i>0&&v<cumulative[i-1]![j]!)))throw Error('Cumulative member contributions must be monotone along each axis and within 0–1');}
 const pointsFor=(radii:number[])=>radii.map((r,i)=>{const p=polar(d.center[0],d.center[1],r,d.startAngle+i*360/n);p.y=d.center[1]+(p.y-d.center[1])*d.verticalRatio;return p;});
 const reserveCore=!!raw&&d.mode==='radar',outer=values.map(v=>(reserveCore?d.coreRadius:0)+v*d.radius),points=pointsFor(outer),core=outer.map(v=>reserveCore?d.coreRadius:Math.min(v,d.coreRadius)),corePoints=pointsFor(core),path=(p:{x:number;y:number}[])=>'M'+p.map(p=>`${p.x},${p.y}`).join('L')+'Z';
 const levelPoints=cumulative.map(row=>pointsFor(row.map((f,j)=>core[j]!+(outer[j]!-core[j]!)*f)));
 const rings=levelPoints.map((p,i)=>({id:ids[i]!,path:path(p)+' '+path(i===0?corePoints:levelPoints[i-1]!),color:bandColors[i]!,points:p}));
 const contexts=raw?(raw.reference?[{values:raw.reference,color:d.background}]:[]):d.contextProfiles??[];
 const context=contexts.map(c=>{color(c.color);if(c.values.length!==n||c.values.some(v=>!unit(v)))throw Error('Reference layer requires complete relative values');return{points:pointsFor(c.values.map(v=>(reserveCore?d.coreRadius:0)+v*d.radius)),color:c.color};});
 const tips=points.map((p,i)=>{const angle=d.startAngle+i*360/n,a=polar(p.x,p.y,d.markerRadius,angle),b=polar(p.x,p.y,d.markerRadius,angle+180);return{point:p,halves:[`M${a.x},${a.y}A${d.markerRadius},${d.markerRadius} 0 0 1 ${b.x},${b.y}Z`,`M${b.x},${b.y}A${d.markerRadius},${d.markerRadius} 0 0 1 ${a.x},${a.y}Z`]};});
 if(!Array.isArray(d.labels)||d.labels.some(l=>!l||!Array.isArray(l.lines)||l.lines.some(v=>typeof v!=='string')||!Array.isArray(l.position)||l.position.length!==2||!l.position.every(finite)||!finite(l.fontSize)||l.fontSize<=0||!finite(l.lineHeight)||l.lineHeight<=0||!['start','middle','end'].includes(l.align)))throw Error('Invalid label text or position');
 if(typeof d.fontFamily!=='string'||!d.fontFamily.trim()||typeof d.groupID!=='string')throw Error('Invalid text style or group ID');
 const backgroundCenter=d.backgroundCenter??d.center,bounds=[...points,...corePoints,...context.flatMap(c=>c.points)];if(d.mode==='dandelion')bounds.push({x:backgroundCenter[0]-d.backgroundRadius,y:backgroundCenter[1]-d.backgroundRadius},{x:backgroundCenter[0]+d.backgroundRadius,y:backgroundCenter[1]+d.backgroundRadius});
 const texts=d.labels.map(l=>{const w=Math.max(0,...l.lines.map(s=>textWidth(s,l.fontSize,d.fontFamily))),left=l.position[0]-(l.align==='end'?w:l.align==='middle'?w/2:0);return{left:left-1,top:l.position[1]-l.fontSize*.82-1,right:left+w+1,bottom:l.position[1]+(l.lines.length-1)*l.lineHeight+l.fontSize*.3+1};});
 if(d.mode==='radar'){const label=raw?d.record!.groupID:d.groupID,w=textWidth(label,d.centerFontSize,d.fontFamily)*1.08;texts.push({left:d.center[0]-w/2-1,top:d.center[1]-d.centerFontSize*.82-1,right:d.center[0]+w/2+1,bottom:d.center[1]+d.centerFontSize*.3+1});}
 const pad=Math.max(d.markerRadius,d.lineWidth,d.borderWidth,d.coreWidth)+1,left=Math.min(0,...bounds.map(p=>p.x-pad),...texts.map(t=>t.left)),top=Math.min(0,...bounds.map(p=>p.y-pad),...texts.map(t=>t.top));
 return{values,totals:raw?.totals??null,emptyGroup:!!raw&&raw.totals.every(v=>v===0),cumulative,points,tips,corePoints,rings,context,backgroundCenter,viewBox:[left,top,Math.max(d.frame[0],...bounds.map(p=>p.x+pad),...texts.map(t=>t.right))-left,Math.max(d.frame[1],...bounds.map(p=>p.y+pad),...texts.map(t=>t.bottom))-top]};
}
export function metricsFromRecord(base:MetricsData,record:MetricsRecord,options:MetricsOptions):MetricsData{
 const g=countData(record,options),n=record.categories.length,recordCopy:MetricsRecord={groupID:record.groupID,categories:[...record.categories],members:record.members.map(m=>({id:m.id,counts:[...m.counts]})),...(record.referenceTotals?{referenceTotals:[...record.referenceTotals]}:{}),...(record.level?{level:record.level}:{})};
 const labels:MetricsLabel[]=record.categories.map((name,i)=>{const angle=base.startAngle+i*360/n,p=polar(base.center[0],base.center[1],base.radius*1.25,angle);return{lines:[name],position:[p.x,p.y],fontSize:12,lineHeight:14,align:Math.cos(angle*Math.PI/180)>.2?'start':Math.cos(angle*Math.PI/180)<-.2?'end':'middle'};});
 const d:MetricsData={...base,inputKind:'counts',record:recordCopy,options:{transform:options.transform,domain:[...options.domain]},categories:[...record.categories],groupID:record.groupID,values:g.values,labels,contextProfiles:[],highlightBoundaries:[]};metricsGeometry(d);return d;
}
