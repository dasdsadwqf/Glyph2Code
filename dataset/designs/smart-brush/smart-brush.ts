import {agentVisColor} from '../_shared/agent-vis.ts';
export interface SmartBrushRow {id:string;axis:number;left?:number|null;right?:number|null}
export interface SmartBrushRecord {groupId:string;rows:SmartBrushRow[]|null}
type Ramp={at:number;color:string}[];
export interface SmartBrushOptions {axisDomain:[number,number];leftDomain:[number,number];rightDomain:[number,number];axisSpacing:[number,number];brush:[number,number];binSize:number;countAtMaxWidth:number;maxSideWidth:number;widthOverflow:'reject'|'clamp';binColorMetric:'frequency'|'mean-angle';binColorDomain:[number,number];binColors:Ramp;arrowColors:Ramp}
export interface SmartBrushBin {top:number;height:number;leftWidth:number;rightWidth:number;leftAngle:number|null;rightAngle:number|null;color:string}
export interface SmartBrushArrow {direction:'above'|'below';y:number;width:number;headHeight:number;stemWidth:number;stemHeight:number;color:string}
export interface SmartBrushData {inputKind:'display-proxy'|'record';frame:[number,number];axisX:number;axisY:[number,number];axisColor:string;axisWidth:number;outlineColor:string;outlineWidth:number;softness:number;opacity:number;showLeft:boolean;showRight:boolean;displayBins:SmartBrushBin[];displayArrows:SmartBrushArrow[];arrowGap:number;arrowMaxWidth:number;arrowHeadRatio:number;arrowStemRatio:number;arrowNeckRatio:number;record:SmartBrushRecord|null;options:SmartBrushOptions|null;reference?:number[];atlasSize?:number[];sourceEvidence?:any}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v),text=(v:unknown):v is string=>typeof v==='string'&&!!v.trim(),rgb=(v:unknown):v is string=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v),pair=(v:unknown):v is[number,number]=>Array.isArray(v)&&v.length===2&&v.every(finite),domain=(v:unknown):v is[number,number]=>pair(v)&&v[1]>v[0]&&finite(v[1]-v[0]),ramp=(v:unknown):v is Ramp=>Array.isArray(v)&&v.length>=2&&v[0]?.at===0&&v.at(-1)?.at===1&&v.every((s,i)=>s&&finite(s.at)&&rgb(s.color)&&(!i||s.at>v[i-1].at)),clamp=(v:number)=>Math.max(0,Math.min(1,v));
const mean=(values:number[])=>values.length?[...values].sort((a,b)=>a-b).reduce((s,v)=>s+v,0)/values.length:null;
function barPoints(x:number,b:SmartBrushBin){const l=b.leftWidth,r=b.rightWidth,dyL=l?l*Math.tan((b.leftAngle??0)*Math.PI/180):0,dyR=r?r*Math.tan((b.rightAngle??0)*Math.PI/180):0;return[[x-l,b.top-dyL],[x,b.top],[x+r,b.top+dyR],[x+r,b.top+b.height+dyR],[x,b.top+b.height],[x-l,b.top+b.height-dyL]];}
function arrowPoints(x:number,a:SmartBrushArrow){const sign=a.direction==='above'?-1:1,y0=a.y,y1=y0+sign*a.stemHeight,y2=y1+sign*a.headHeight,w=a.width/2,s=a.stemWidth/2;return[[x-s,y0],[x+s,y0],[x+s,y1],[x+w,y1],[x,y2],[x-w,y1],[x-s,y1]];}
export function smartBrushGeometry(d:SmartBrushData){
 if(!d||!['display-proxy','record'].includes(d.inputKind)||!pair(d.frame)||d.frame.some(v=>v<=0)||!finite(d.axisX)||!domain(d.axisY)||![d.axisWidth,d.outlineWidth,d.softness,d.arrowGap,d.arrowMaxWidth,d.arrowHeadRatio,d.arrowStemRatio,d.arrowNeckRatio].every(v=>finite(v)&&v>=0)||!finite(d.opacity)||d.opacity<0||d.opacity>1||d.arrowNeckRatio>1||typeof d.showLeft!=='boolean'||typeof d.showRight!=='boolean'||!d.showLeft&&!d.showRight||![d.axisColor,d.outlineColor].every(rgb))throw Error('Smart Brushing画布、轴、线宽、箭头样式或显示侧无效');
 let bins:(SmartBrushBin&{count:number|null;interval:[number,number]|null})[]=[],arrows:SmartBrushArrow[]=[],count:number|null=null,selectedCount:number|null=null,aboveCount:number|null=null,belowCount:number|null=null,groupId='source-display',widthClamped=false,status:'display-estimate'|'observed'|'empty'|'unknown'='display-estimate',brushY:[number,number]|null=null;
 if(d.inputKind==='record'){
  const r=d.record,o=d.options;
  if(!r||!text(r.groupId)||r.rows!==null&&!Array.isArray(r.rows)||!o||![o.axisDomain,o.leftDomain,o.rightDomain,o.binColorDomain].every(domain)||!pair(o.axisSpacing)||o.axisSpacing.some(v=>v<=0)||!domain(o.brush)||o.brush[0]<o.axisDomain[0]||o.brush[1]>o.axisDomain[1]||!finite(o.binSize)||o.binSize<=0||!finite(o.countAtMaxWidth)||o.countAtMaxWidth<=0||!finite(o.maxSideWidth)||o.maxSideWidth<=0||!['reject','clamp'].includes(o.widthOverflow)||!['frequency','mean-angle'].includes(o.binColorMetric)||!ramp(o.binColors)||!ramp(o.arrowColors))throw Error('须提供原始行、各轴域/间距、brush/binSize、共同频次宽度域与明确色标');
  groupId=r.groupId;count=r.rows===null?null:r.rows.length;status=r.rows===null?'unknown':r.rows.length?'observed':'empty';
  const y=(v:number,ds:[number,number])=>d.axisY[1]-(v-ds[0])/(ds[1]-ds[0])*(d.axisY[1]-d.axisY[0]);brushY=[y(o.brush[1],o.axisDomain),y(o.brush[0],o.axisDomain)];
  const n=Math.ceil((o.brush[1]-o.brush[0])/o.binSize);if(!Number.isSafeInteger(n)||n>10000)throw Error('binSize产生过多区间，请显式使用不超过10000个区间');
  if(r.rows!==null){
   selectedCount=0;aboveCount=0;belowCount=0;const ids=new Set<string>(),groups=Array.from({length:n},()=>({count:0,left:[]as number[],right:[]as number[]}));
   for(const row of r.rows){
    if(!row||!text(row.id)||ids.has(row.id)||!finite(row.axis)||row.axis<o.axisDomain[0]||row.axis>o.axisDomain[1])throw Error('每行须有唯一ID和中轴域内有限值');ids.add(row.id);
    for(const[visible,value,ds]of [[d.showLeft,row.left,o.leftDomain],[d.showRight,row.right,o.rightDomain]]as const)if(visible&&(!finite(value)||value<ds[0]||value>ds[1]))throw Error('显示侧须有其域内有限邻轴值，不能用0代替缺失');
    if(row.axis>o.brush[1]){aboveCount++;continue;}if(row.axis<o.brush[0]){belowCount++;continue;}selectedCount++;
    const index=Math.min(n-1,Math.floor((row.axis-o.brush[0])/o.binSize)),g=groups[index]!;g.count++;
    if(d.showLeft)g.left.push(Math.atan2(y(row.axis,o.axisDomain)-y(row.left!,o.leftDomain),o.axisSpacing[0])*180/Math.PI);
    if(d.showRight)g.right.push(Math.atan2(y(row.right!,o.rightDomain)-y(row.axis,o.axisDomain),o.axisSpacing[1])*180/Math.PI);
   }
   bins=groups.map((g,i)=>{const lo=o.brush[0]+i*o.binSize,hi=Math.min(o.brush[1],o.brush[0]+(i+1)*o.binSize),fraction=g.count/o.countAtMaxWidth;if(fraction>1&&o.widthOverflow==='reject')throw Error('区间频次超过共同宽度域，须扩展域或显式clamp');widthClamped ||=fraction>1;const leftAngle=mean(g.left),rightAngle=mean(g.right),value=o.binColorMetric==='frequency'?g.count:mean([leftAngle,rightAngle].filter((a):a is number=>a!==null))??0,c=clamp((value-o.binColorDomain[0])/(o.binColorDomain[1]-o.binColorDomain[0]));return{top:y(hi,o.axisDomain),height:y(lo,o.axisDomain)-y(hi,o.axisDomain),leftWidth:d.showLeft?clamp(fraction)*o.maxSideWidth:0,rightWidth:d.showRight?clamp(fraction)*o.maxSideWidth:0,leftAngle,rightAngle,color:agentVisColor(o.binColors,c),count:g.count,interval:[lo,hi]};});
   for(const[direction,num,at]of [['above',aboveCount,brushY[0]-d.arrowGap],['below',belowCount,brushY[1]+d.arrowGap]]as const){if(!num)continue;const f=num/count!,width=d.arrowMaxWidth*f;arrows.push({direction,y:at,width,headHeight:width*d.arrowHeadRatio,stemWidth:width*d.arrowNeckRatio,stemHeight:width*d.arrowStemRatio,color:agentVisColor(o.arrowColors,f)});}
  }
 }else{
  if(!Array.isArray(d.displayBins)||!Array.isArray(d.displayArrows)||!d.displayBins.every(b=>b&&[b.top,b.height,b.leftWidth,b.rightWidth].every(finite)&&b.height>0&&Math.min(b.leftWidth,b.rightWidth)>=0&&[b.leftAngle,b.rightAngle].every(a=>a===null||finite(a)&&Math.abs(a)<90)&&(!b.leftWidth||b.leftAngle!==null)&&(!b.rightWidth||b.rightAngle!==null)&&rgb(b.color))||!d.displayArrows.every(a=>a&&['above','below'].includes(a.direction)&&[a.y,a.width,a.headHeight,a.stemWidth,a.stemHeight].every(finite)&&Math.min(a.width,a.headHeight,a.stemWidth,a.stemHeight)>=0&&a.stemWidth<=a.width&&rgb(a.color)))throw Error('显示直方条/箭头须有有限几何、RGB和非退化方向，不代表原始计数');
  bins=d.displayBins.map(b=>({...b,leftWidth:d.showLeft?b.leftWidth:0,rightWidth:d.showRight?b.rightWidth:0,count:null,interval:null}));arrows=d.displayArrows.map(a=>({...a}));
 }
 const shapes=bins.map(b=>({...b,points:barPoints(d.axisX,b)})),arrowShapes=arrows.map(a=>({...a,points:arrowPoints(d.axisX,a)}));
 // The background axis is clipped by the frame; only visible data and state markers expand it.
 const stateCorners=status==='empty'?[[d.axisX-2,(d.axisY[0]+d.axisY[1])/2-2],[d.axisX+2,(d.axisY[0]+d.axisY[1])/2+2]]:status==='unknown'&&brushY?[[d.axisX-3,brushY[0]],[d.axisX+3,brushY[1]]]:[];
 const points=shapes.filter(b=>b.leftWidth||b.rightWidth).flatMap(b=>b.points).concat(arrowShapes.flatMap(a=>a.points),stateCorners),pad=Math.max(d.outlineWidth/2,stateCorners.length?.5:0)+3*d.softness;
 if(!points.flat().every(finite))throw Error('显示方向或尺度超出双精度范围');
 const left=Math.min(0,...points.map(p=>p[0]!-pad)),top=Math.min(0,...points.map(p=>p[1]!-pad)),right=Math.max(d.frame[0],...points.map(p=>p[0]!+pad)),bottom=Math.max(d.frame[1],...points.map(p=>p[1]!+pad));if(![right-left,bottom-top].every(finite))throw Error('视口超出双精度范围');
 return{groupId,status,count,selectedCount,aboveCount,belowCount,bins:shapes,arrows:arrowShapes,widthClamped,brushY,viewBox:[left,top,right-left,bottom-top]as[number,number,number,number]};
}
export function smartBrushFromRecord(base:SmartBrushData,record:SmartBrushRecord,options:SmartBrushOptions):SmartBrushData{const d={...base,inputKind:'record'as const,record:structuredClone(record),options:structuredClone(options)};smartBrushGeometry(d);return d;}
