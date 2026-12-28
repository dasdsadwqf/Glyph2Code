import{annularPath,polar}from'../_shared/smartadp.ts';
import {synthRingPublicationGradients,type SynthRingPublicationGradientPaint} from './synth-ring-publication-gradient.ts';
type Pair=[number,number];
type Difficulty='easy'|'moderate'|'challenging';
type Aspect='reactants'|'instruments'|'operations';
export interface SynthRingRecord{reactionId:string;steps:{duration:number;yield:number}[];difficulty:Record<Aspect,Difficulty>}
export interface SynthRingOptions{durationMax:number;difficultyPalette:Record<Difficulty,string>}
export interface SynthRingData{inputKind:'display-proxy'|'record';frame:Pair;center:Pair;radius:number;outerBand:number;foregroundInset?:number;publicationGradientPaint?:SynthRingPublicationGradientPaint;difficultyBand:Pair;gapAngle:number;startAngle:number;borderWidth:number;borderColor:string;background:string;colors:Record<'durationCurrent'|'durationTotal'|'yieldCurrent'|'yieldTotal',string>;duration:number;totalDuration:number;yield:number;totalYield:number;difficultyColors:[string,string,string];reactionId:string;record:SynthRingRecord|null;options:SynthRingOptions|null;reference?:[number,number,number,number];atlasSize?:Pair;sourceEvidence?:any}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const rgb=(v:unknown)=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v);
const aspects:Aspect[]=['reactants','instruments','operations'];
export function synthRingFromSteps(base:SynthRingData,record:SynthRingRecord,options:SynthRingOptions):SynthRingData{
 const d={...base,inputKind:'record'as const,record:structuredClone(record),options:structuredClone(options)};synthRingGeometry(d);return d;
}
export function synthRingGeometry(d:SynthRingData){
 if(!d||!['display-proxy','record'].includes(d.inputKind)||!Array.isArray(d.frame)||d.frame.length!==2||!d.frame.every(x=>finite(x)&&x>0)||!Array.isArray(d.center)||d.center.length!==2||!d.center.every(finite)||![d.radius,d.outerBand,d.gapAngle,d.startAngle,d.borderWidth].every(finite)||d.radius<=0||d.outerBand<=0||d.outerBand>=1||d.gapAngle<0||d.gapAngle>=120||d.borderWidth<0||!Array.isArray(d.difficultyBand)||d.difficultyBand.length!==2||!d.difficultyBand.every(finite)||d.difficultyBand[0]<=0||d.difficultyBand[1]<=d.difficultyBand[0]||d.difficultyBand[1]>=1-d.outerBand)throw Error('反应环的画布、位置、环宽、内孔或角度无效');
 for(const c of[d.borderColor,d.background,...['durationCurrent','durationTotal','yieldCurrent','yieldTotal'].map(k=>d.colors?.[k as keyof typeof d.colors])])if(!rgb(c))throw Error('反应环的边框、背景和四个时长/产率颜色须为六位RGB');
 const inset=d.foregroundInset===undefined?0:d.foregroundInset;if(!finite(inset)||inset<0||inset*2>=d.outerBand)throw Error('浅色前景弧内缩须非负且不能挤空环带');
 let duration=d.duration,totalDuration=d.totalDuration,yieldValue=d.yield,totalYield=d.totalYield,difficultyColors=d.difficultyColors,reactionId=d.reactionId;
 let stats:{currentDuration:number;totalDuration:number;currentYield:number;totalYield:number;stepCount:number}|null=null;
 if(d.inputKind==='record'){
  const r=d.record,o=d.options;
  if(!r||typeof r.reactionId!=='string'||!r.reactionId.trim()||!Array.isArray(r.steps)||!r.steps.length||r.steps.some(s=>!s||!finite(s.duration)||s.duration<0||!finite(s.yield)||s.yield<0||s.yield>1)||!r.difficulty||aspects.some(k=>!['easy','moderate','challenging'].includes(r.difficulty[k])))throw Error('须提供反应ID、非空完整步骤数组及三个明确难度标签；缺失不是0');
  if(!o||!finite(o.durationMax)||o.durationMax<=0||['easy','moderate','challenging'].some(k=>!rgb(o.difficultyPalette?.[k as Difficulty])))throw Error('须明确共同时间上限及easy/moderate/challenging的三色表');
  const last=r.steps.at(-1)!,sum=r.steps.reduce((a,s)=>a+s.duration,0),product=r.steps.reduce((a,s)=>a*s.yield,1);
  if(!finite(sum)||sum>o.durationMax)throw Error('累计时长超出共同时间域，不截断或按实例自动缩放');
  duration=last.duration/o.durationMax;totalDuration=sum/o.durationMax;yieldValue=last.yield;totalYield=product;difficultyColors=aspects.map(k=>o.difficultyPalette[r.difficulty[k]])as[string,string,string];reactionId=r.reactionId;
  stats={currentDuration:last.duration,totalDuration:sum,currentYield:last.yield,totalYield:product,stepCount:r.steps.length};
 }
 if(typeof reactionId!=='string'||!reactionId.trim()||![duration,totalDuration,yieldValue,totalYield].every(v=>finite(v)&&v>=0&&v<=1)||duration>totalDuration||totalYield>yieldValue+1e-12||!Array.isArray(difficultyColors)||difficultyColors.length!==3||!difficultyColors.every(rgb))throw Error('显示时长/产率须明确且保留累计关系，三个难度颜色不能缺失');
 const [cx,cy]=d.center,R=d.radius,outerInner=R*(1-d.outerBand),difficultyInner=R*d.difficultyBand[0],difficultyOuter=R*d.difficultyBand[1];
 const arc=(channel:string,value:number,color:string,left=false)=>{const span=180*value,start=left?d.startAngle-span:d.startAngle,end=left?d.startAngle:d.startAngle+span;const front=channel==='duration'||channel==='total-yield',outer=R*(1-(front?inset:0)),inner=outerInner+(front?R*inset:0);return{channel,value,span,color,start,end,outer,inner,path:span?annularPath(cx,cy,outer,inner,start,end):''};};
 const arcs=[arc('total-duration',totalDuration,d.colors.durationTotal),arc('duration',duration,d.colors.durationCurrent),arc('yield',yieldValue,d.colors.yieldCurrent,true),arc('total-yield',totalYield,d.colors.yieldTotal,true)];
 const difficulty=aspects.map((field,i)=>{const start=d.startAngle+i*120+d.gapAngle/2,end=d.startAngle+(i+1)*120-d.gapAngle/2;return{field,color:difficultyColors[i]!,start,end,path:annularPath(cx,cy,difficultyOuter,difficultyInner,start,end)};});
 const divider=[d.startAngle,d.startAngle+180].map(angle=>({start:polar(cx,cy,outerInner,angle),end:polar(cx,cy,R,angle)}));
 const circles=[R,outerInner,difficultyOuter,difficultyInner].map(r=>({cx,cy,r}));
 const pad=d.borderWidth/2+1,left=Math.min(0,Math.floor(cx-R-pad)),top=Math.min(0,Math.floor(cy-R-pad)),right=Math.max(d.frame[0],Math.ceil(cx+R+pad)),bottom=Math.max(d.frame[1],Math.ceil(cy+R+pad));const viewBox:[number,number,number,number]=[left,top,right-left,bottom-top];if(!viewBox.every(finite)||!circles.every(c=>finite(c.r)))throw Error('反应环尺度超出有限数值范围');

 const publicationPaint = d.inputKind === 'display-proxy' ? d.publicationGradientPaint : undefined;
 const publicationYieldBlur = publicationPaint?.yieldBlurSigmaPx;
 if (publicationYieldBlur !== undefined &&
     (!finite(publicationYieldBlur) || publicationYieldBlur < 0 || publicationYieldBlur >= R - outerInner))
  throw Error('刊印产率弧的柔化量须适合外层环带宽度');
 const publicationGradients = synthRingPublicationGradients(
  publicationPaint,
  [cx,cy], [arcs[0]!,arcs[1]!], [difficultyInner,difficultyOuter], difficulty);
 const publicationGradientByRole = Object.fromEntries(publicationGradients.map(g=>[g.role,g]));
 return{reactionId,stats,duration,totalDuration,yield:yieldValue,totalYield,arcs,difficulty,circles,divider,viewBox,
  publicationGradients,publicationGradientByRole,publicationYieldBlur};
}
