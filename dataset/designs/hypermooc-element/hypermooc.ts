import {annularPath,polar} from '../_shared/smartadp.ts';
import {agentVisColor} from '../_shared/agent-vis.ts';
import {copycatExonFraction} from '../_shared/copycat.ts';
type P=[number,number];export type HyperKind='concept'|'figure'|'equation'|'example';export type HyperRelation='association'|'similarity';
interface Stop{at:number;color:string}
export interface HyperRecord{present:boolean;primaryKind:HyperKind|null;importance:number|null;demonstrations:{start:number;end:number}[]|null;relationships:{at:number;kind:HyperRelation}[]|null;materials:{at:number;kind:HyperKind}[]|null}
export interface HyperOptions{courseDomain:P;importanceDomain:P;durationDomain:P;radiusRange:P;radiusMapping:'linear'|'sqrt';currentTime:number|null}
export interface HyperData{
 inputKind:'display-estimate'|'course-data';mode:'radial'|'petal';frame:P;center:P;radius:number|null;aspect:number;angleOffset:number;opacity:number;importance:number|null;durationFraction:number|null;
 relationships:{phase:number;kind:HyperRelation}[]|null;demonstrations:{start:number;end:number}[]|null;materials:{phase:number;kind:HyperKind}[]|null;primaryKind:HyperKind|null;
 cursorPhase:number|null;startAngle:number;coreRatio:number;trackRatio:number;bandWidthRatio:number;dotRatio:number;materialRatio:number;materialDistance:number;clockRatio:number;clockWidthRatio:number;clockDash:P;bodyWidthRatio:number;
 lobeOffset:P;lobeRatio:number;slotOffsets:[P,P,P,P];slotRatio:number;iconRatio:number;dotGridGap:number;dotGridTop:number;importanceTrack:P;labels:boolean;labelFontRatio:number;showClock:boolean;showCross:boolean;
 durationDisplay?: {centerOffsetRatio: P; radiusRatio: number; bandWidthRatio: number};
 corePalette:Stop[];importancePalette:Stop[];palette:Record<'background'|'border'|'association'|'similarity'|'track'|'clock'|HyperKind,string>;
 record:HyperRecord|null;options:HyperOptions|null;empty:boolean;statistics:any;demonstrationRadiusRatio?:number;materialRotation?:'radial'|'upright';coreOffset?:P;materialScale?:Partial<Record<HyperKind,number>>;reference?:[number,number,number,number];atlasSize?:P;sourceEvidence?:any;
}
const kinds=['concept','figure','equation','example'],relations=['association','similarity'];
const finite=(v:number)=>{if(typeof v!=='number'||!Number.isFinite(v))throw Error('需要有限数值，未知请用null');};
const pair=(p:P)=>{if(!Array.isArray(p)||p.length!==2)throw Error('需要二维值');p.forEach(finite);};
const fraction=(v:number|null)=>{if(v!==null){finite(v);if(v<0||v>1)throw Error('归一值须位于0–1，不能静默拟合或裁剪');}};
const color=(c:string)=>{if(!/^#[\da-f]{6}$/i.test(c))throw Error('配色须#RRGGBB');};
function domain(p:P){pair(p);if(p[1]<=p[0]||!Number.isFinite(p[1]-p[0]))throw Error('共同量程须有限且严格递增');}
function ramp(stops:Stop[]){if(!Array.isArray(stops)||stops.length<2)throw Error('需要颜色节点');let last=-Infinity;for(const s of stops){fraction(s.at);color(s.color);if(s.at<=last)throw Error('颜色节点须递增');last=s.at;}if(stops[0]!.at!==0||stops.at(-1)!.at!==1)throw Error('色标须覆盖0–1');}
function optionsValid(o:HyperOptions|null){if(!o)throw Error('需要显式课程域、重要性域与尺寸映射');domain(o.courseDomain);domain(o.importanceDomain);domain(o.durationDomain);domain(o.radiusRange);if(o.radiusRange[0]<=0||!['linear','sqrt'].includes(o.radiusMapping))throw Error('半径范围或映射无效');if(o.currentTime!==null){finite(o.currentTime);if(o.currentTime<o.courseDomain[0]||o.currentTime>o.courseDomain[1])throw Error('课程游标超出共同时间域');}}
function validate(d:HyperData){
 if(!d||!['display-estimate','course-data'].includes(d.inputKind)||!['radial','petal'].includes(d.mode))throw Error('HyperMOOC输入或布局无效');pair(d.frame);pair(d.center);pair(d.clockDash);pair(d.lobeOffset);pair(d.importanceTrack);if(d.frame.some(v=>v<=0))throw Error('画布须为正');if(d.radius!==null){finite(d.radius);if(d.radius<=0)throw Error('半径须为正或null');}
 for(const v of[d.aspect,d.angleOffset,d.opacity,d.startAngle,d.coreRatio,d.trackRatio,d.bandWidthRatio,d.dotRatio,d.materialRatio,d.materialDistance,d.clockRatio,d.clockWidthRatio,d.bodyWidthRatio,d.lobeRatio,d.slotRatio,d.iconRatio,d.dotGridGap,d.dotGridTop,d.labelFontRatio])finite(v);
 if (d.durationDisplay !== undefined) {
   const {centerOffsetRatio, radiusRatio, bandWidthRatio} = d.durationDisplay;
   pair(centerOffsetRatio);
   finite(radiusRatio);
   finite(bandWidthRatio);
   if (radiusRatio <= 0 || bandWidthRatio <= 0 || bandWidthRatio / 2 >= radiusRatio) throw Error('时长弧带的半径和宽度无效');
 }
 if(d.aspect<=0||d.opacity<0||d.opacity>1||d.coreRatio<=0||d.coreRatio>=1||d.trackRatio<=0||d.trackRatio>=1||[d.bandWidthRatio,d.dotRatio,d.materialRatio,d.materialDistance,d.clockRatio,d.clockWidthRatio,d.bodyWidthRatio,d.slotRatio,d.iconRatio,d.dotGridGap,d.labelFontRatio,...d.clockDash].some(v=>v<=0)||d.lobeRatio<=Math.max(...d.lobeOffset)||d.lobeOffset.some(v=>v<=0)||d.importanceTrack[1]<=d.importanceTrack[0]||d.importanceTrack[1]-d.importanceTrack[0]>360)throw Error('尺寸、比例、颜色或花瓣参数无效');
 for(const v of[d.labels,d.showClock,d.showCross,d.empty])if(typeof v!=='boolean')throw Error('显示开关须布尔值');if(!Array.isArray(d.slotOffsets)||d.slotOffsets.length!==4)throw Error('需要四个明确的花瓣槽位');d.slotOffsets.forEach(pair);ramp(d.corePalette);ramp(d.importancePalette);for(const c of Object.values(d.palette))color(c);for(const key of['background','border','association','similarity','track','clock',...kinds])if(!d.palette[key as keyof HyperData['palette']])throw Error('缺少语义配色');fraction(d.importance);fraction(d.durationFraction);fraction(d.cursorPhase);if(d.primaryKind!==null&&!kinds.includes(d.primaryKind))throw Error('主元素类别无效');
 if(d.relationships!==null){if(!Array.isArray(d.relationships))throw Error('关系须数组或null');for(const r of d.relationships){fraction(r.phase);if(r.phase===null||!relations.includes(r.kind))throw Error('关系时间或类型无效');}}
 if(d.materials!==null){if(!Array.isArray(d.materials))throw Error('材料须数组或null');for(const r of d.materials){fraction(r.phase);if(r.phase===null||!kinds.includes(r.kind))throw Error('材料时间或类型无效');}}
 if(d.demonstrations!==null){if(!Array.isArray(d.demonstrations))throw Error('示范须数组或null');for(const r of d.demonstrations){fraction(r.start);fraction(r.end);if(r.start===null||r.end===null||r.end<r.start)throw Error('示范时间须递增，零时长可保留');}}
 if(d.demonstrationRadiusRatio!==undefined){finite(d.demonstrationRadiusRatio);if(d.demonstrationRadiusRatio<=0)throw Error('示范轨道比例须为正');}if(d.coreOffset)pair(d.coreOffset);for(const v of Object.values(d.materialScale??{})){finite(v);if(v<=0)throw Error('类别图标倍率须为正');}if(d.materialRotation!==undefined&&!['radial','upright'].includes(d.materialRotation))throw Error('材料方向无效');if(d.inputKind==='course-data')optionsValid(d.options);
}
function derive(record:HyperRecord|null,o:HyperOptions){
 optionsValid(o);const empty={importance:null,durationFraction:null,radius:null,relationships:null,demonstrations:null,materials:null,primaryKind:null,cursorPhase:null}as Pick<HyperData,'importance'|'durationFraction'|'radius'|'relationships'|'demonstrations'|'materials'|'primaryKind'|'cursorPhase'>;
 if(record===null)return{...empty,empty:false,statistics:{present:null,totalDemonstrationTime:null}};
 if(typeof record!=='object'||typeof record.present!=='boolean')throw Error('record需要明确present');if(!record.present)return{...empty,empty:true,statistics:{present:false,totalDemonstrationTime:null}};
 if(record.primaryKind!==null&&!kinds.includes(record.primaryKind))throw Error('元素类别无效');const phase=(t:number)=>{finite(t);if(t<o.courseDomain[0]||t>o.courseDomain[1])throw Error('事件超出显式课程时间域');return(t-o.courseDomain[0])/(o.courseDomain[1]-o.courseDomain[0]);};
 let importance:number|null=null;if(record.importance!==null){finite(record.importance);importance=(record.importance-o.importanceDomain[0])/(o.importanceDomain[1]-o.importanceDomain[0]);fraction(importance);}
 let demonstrations:HyperData['demonstrations']=null,durationFraction:number|null=null,radius:number|null=null,totalDemonstrationTime:number|null=null;
 if(record.demonstrations!==null){if(!Array.isArray(record.demonstrations))throw Error('示范须数组或null');const ranges:P[]=record.demonstrations.map(v=>{phase(v.start);phase(v.end);if(v.end<v.start)throw Error('示范结束不可早于开始');return[v.start,v.end];});durationFraction=copycatExonFraction(o.courseDomain,ranges.filter(v=>v[1]>v[0]))!;totalDemonstrationTime=durationFraction*(o.courseDomain[1]-o.courseDomain[0]);const f=(totalDemonstrationTime-o.durationDomain[0])/(o.durationDomain[1]-o.durationDomain[0]);fraction(f);radius=o.radiusRange[0]+(o.radiusRange[1]-o.radiusRange[0])*(o.radiusMapping==='sqrt'?Math.sqrt(f):f);finite(radius);demonstrations=ranges.map(([start,end])=>({start:phase(start),end:phase(end)})).sort((a,b)=>a.start-b.start);}
 const relationships=record.relationships===null?null:record.relationships.map(v=>{if(!relations.includes(v.kind))throw Error('关系类型无效');return{phase:phase(v.at),kind:v.kind};}).sort((a,b)=>a.phase-b.phase),materials=record.materials===null?null:record.materials.map(v=>{if(!kinds.includes(v.kind))throw Error('材料类型无效');return{phase:phase(v.at),kind:v.kind};}).sort((a,b)=>a.phase-b.phase);
 return{importance,durationFraction,radius,relationships,demonstrations,materials,primaryKind:record.primaryKind,cursorPhase:o.currentTime===null?null:phase(o.currentTime),empty:false,statistics:{present:true,totalDemonstrationTime,demonstrations:record.demonstrations?.length??null,relationships:relationships?.length??null,materials:materials?.length??null,importanceProvidedExplicitly:true,radiusMapping:o.radiusMapping}};
}
export function cloverPath(dx:number,dy:number,r:number){for(const n of[dx,dy,r])finite(n);if(dx<=0||dy<=0||r<=Math.max(dx,dy))throw Error('花瓣圆必须相交');const sx=Math.sqrt(r*r-dx*dx),sy=Math.sqrt(r*r-dy*dy),points:P[]=[[0,-dy-sx],[dx+sy,0],[0,dy+sx],[-dx-sy,0]],centers:P[]=[[dx,-dy],[dx,dy],[-dx,dy],[-dx,-dy]];let path=`M${points[0]!.join(' ')}`;for(let i=0;i<4;i++){const a=points[i]!,b=points[(i+1)%4]!,c=centers[i]!,lo=Math.atan2(a[1]-c[1],a[0]-c[0]),hi=Math.atan2(b[1]-c[1],b[0]-c[0]),span=(hi-lo+2*Math.PI)%(2*Math.PI);path+=` A${r} ${r} 0 ${span>Math.PI?1:0} 1 ${b.join(' ')}`;}return path+' Z';}
function band(cx:number,cy:number,r:number,w:number,a:number,b:number){if(b<=a)return'';const inner=Math.max(0,r-w/2),outer=r+w/2;if(b-a===360)return annularPath(cx,cy,outer,inner,a,a+180)+' '+annularPath(cx,cy,outer,inner,a+180,b);return annularPath(cx,cy,outer,inner,a,b);}
export function hyperGeometry(d:HyperData){
 validate(d);const raw=d.inputKind==='course-data'?derive(d.record,d.options!):null,u=raw?{...d,...raw}:d,paths:{d:string;fill:string;stroke:string;width:number;role:string}[]=[],circles:{cx:number;cy:number;r:number;fill:string;stroke:string;width:number;role:string;dash?:P}[]=[],relationshipDots:{cx:number;cy:number;r:number;fill:string;kind:HyperRelation}[]=[],icons:{cx:number;cy:number;r:number;kind:HyperKind;angle:number;fill:string}[]=[],labels:{cx:number;cy:number;text:string;font:number;stroke:string}[]=[],unknown:P[]=[],support:P[]=[];let importanceMarker:P[]=[],coreColor=u.importance===null?'none':agentVisColor(u.corePalette,u.importance);const missing=(p:P)=>{unknown.push(p);support.push([p[0]-10,p[1]-10],[p[0]+10,p[1]+10]);};
 const circle=(c:P,r:number,fill:string,stroke:string,width:number,role:string,dash?:P)=>{circles.push({cx:c[0],cy:c[1],r,fill,stroke,width,role,dash});support.push([c[0]-r-width,c[1]-r-width],[c[0]+r+width,c[1]+r+width]);};
 const at=(c:P,r:number,angle:number):P=>{const p=polar(...c,r,angle+u.angleOffset);return[p.x,p.y];};
 const addBand=(c:P,r:number,width:number,a:number,b:number,fill:string,role:string,round=false)=>{const path=band(...c,r,width,a+u.angleOffset,b+u.angleOffset);if(!path)return;paths.push({d:path,fill,stroke:'none',width:0,role});for(let i=0;i<=64;i++)support.push(at(c,r+width/2,a+(b-a)*i/64));if(round&&b-a<360)for(const t of[a,b])circle(at(c,r,t),width/2,fill,'none',0,role+'-cap');};
 const addIcon=(c:P,r:number,kind:HyperKind,angle:number)=>{icons.push({cx:c[0],cy:c[1],r,kind,angle,fill:u.palette[kind]});support.push([c[0]-r*1.5,c[1]-r*1.5],[c[0]+r*1.5,c[1]+r*1.5]);};
 if(!u.empty){if(u.radius===null)missing([0,0]);else{const r=u.radius,zero:P=[0,0],width=r*u.bandWidthRatio;
  if(u.mode==='radial'){
   circle(zero,r,u.palette.background,u.palette.border,r*u.bodyWidthRatio,'body');const core:P=u.coreOffset?[u.coreOffset[0]*r,u.coreOffset[1]*r]:zero;circle(core,r*u.coreRatio,coreColor,'none',0,'core');if(u.importance===null)missing(core);
   if(u.demonstrations===null)missing([-r*u.trackRatio,0]);else for(const a of u.demonstrations)addBand(zero,r*(u.demonstrationRadiusRatio??u.trackRatio),width,u.startAngle+a.start*360,u.startAngle+a.end*360,u.palette.track,'demonstration',true);
   if(u.relationships===null)missing([0,-r*u.trackRatio]);else for(const a of u.relationships){const p=at(zero,r*u.trackRatio,u.startAngle+a.phase*360);relationshipDots.push({cx:p[0],cy:p[1],r:r*u.dotRatio,fill:u.palette[a.kind],kind:a.kind});support.push([p[0]-r*u.dotRatio,p[1]-r*u.dotRatio],[p[0]+r*u.dotRatio,p[1]+r*u.dotRatio]);}
   if(u.showClock){const rr=r*u.clockRatio;circle(zero,rr,'none',u.palette.clock,r*u.clockWidthRatio,'clock',u.clockDash.map(v=>v*r)as P);const tip=at(zero,rr,u.startAngle),p1=at(zero,rr,u.startAngle-5),p2=at(zero,rr+r*.09,u.startAngle-5);paths.push({d:`M${tip.join(' ')}L${p1.join(' ')}L${p2.join(' ')}Z`,fill:u.palette.clock,stroke:'none',width:0,role:'clock-start'});if(u.cursorPhase!==null)circle(at(zero,rr,u.startAngle+u.cursorPhase*360),r*.028,u.palette.clock,'none',0,'cursor');}
   if(u.materials===null)missing([0,-r*u.materialDistance]);else for(const m of u.materials){const angle=u.startAngle+m.phase*360,p=at(zero,r*u.materialDistance,angle);addIcon(p,r*u.materialRatio*(u.materialScale?.[m.kind]??1),m.kind,(u.materialRotation==='upright'?0:angle+90)+u.angleOffset);}
  }else{
   paths.push({d:cloverPath(u.lobeOffset[0]*r,u.lobeOffset[1]*r,u.lobeRatio*r),fill:'#ffffff',stroke:u.palette.border,width:r*u.bodyWidthRatio,role:'petal'});support.push([-r*(u.lobeOffset[0]+u.lobeRatio),-r*(u.lobeOffset[1]+u.lobeRatio)],[r*(u.lobeOffset[0]+u.lobeRatio),r*(u.lobeOffset[1]+u.lobeRatio)]);
   const slots=u.slotOffsets.map(p=>[p[0]*r,p[1]*r]as P),track=r*u.slotRatio;
   if(u.primaryKind===null)missing(slots[0]!);else addIcon([slots[0]![0],slots[0]![1]-r*.05],r*u.iconRatio,u.primaryKind,0);
   if(u.relationships===null)missing(slots[1]!);else{const columns=Math.min(3,u.relationships.length);for(const[i,a]of u.relationships.entries()){const x=slots[1]![0]+(i%3-(columns-1)/2)*r*u.dotGridGap,y=slots[1]![1]+r*u.dotGridTop+Math.floor(i/3)*r*u.dotGridGap;relationshipDots.push({cx:x,cy:y,r:r*u.dotRatio,fill:u.palette[a.kind],kind:a.kind});support.push([x-r*u.dotRatio,y-r*u.dotRatio],[x+r*u.dotRatio,y+r*u.dotRatio]);}}
   const[a,b]=u.importanceTrack;for(let i=0;i<64;i++){const t0=i/64,t1=(i+1)/64;addBand(slots[2]!,track,width,a+(b-a)*t0,a+(b-a)*Math.min(1,t1+.005),agentVisColor(u.importancePalette,1-(t0+t1)/2),'importance-scale');}
   if(u.importance===null)missing(slots[2]!);else{const theta=a+(b-a)*(1-u.importance);importanceMarker=[at(slots[2]!,track+width*.8,theta),at(slots[2]!,track+width*2.4,theta-8),at(slots[2]!,track+width*2.4,theta+8)];paths.push({d:'M'+importanceMarker.map(p=>p.join(' ')).join('L')+'Z',fill:agentVisColor(u.importancePalette,u.importance),stroke:'none',width:0,role:'importance-marker'});support.push(...importanceMarker);}
   const durationSlot = slots[3]!;
   circle(durationSlot,track,'none',u.palette.clock,r*u.clockWidthRatio,'duration-scale',u.clockDash.map(v=>v*r)as P);
   if (u.durationFraction === null) missing(durationSlot);
   else {
     const layout = u.durationDisplay;
     const arcCenter = layout ? layout.centerOffsetRatio.map(v => v * r) as P : durationSlot;
     const arcRadius = layout ? layout.radiusRatio * r : track;
     const arcWidth = layout ? layout.bandWidthRatio * r : width;
     addBand(arcCenter, arcRadius, arcWidth, u.startAngle, u.startAngle + u.durationFraction * 360, u.palette.track, 'duration', true);
   }
   if(u.showCross){const c=r*.14;paths.push({d:`M${-c} 0H${c} M0 ${-c}V${c}`,fill:'none',stroke:'#dddddd',width:r*.025,role:'cross'});}
   if(u.labels)for(let i=0;i<4;i++){const p=slots[i]!,text=i===0?(u.primaryKind??'?'):['','relationship','importance','duration'][i]!;labels.push({cx:p[0],cy:p[1]+(i<2?r*.31:0),text,font:r*u.labelFontRatio,stroke:i===0?(u.primaryKind?u.palette[u.primaryKind]:u.palette.border):i===2?'#30649c':u.palette.track});}
  }
 }}
 let l=0,t=0,right=u.frame[0],bottom=u.frame[1];for(const p of support){const x=u.center[0]+p[0],y=u.center[1]+p[1]*u.aspect;finite(x);finite(y);l=Math.min(l,Math.floor(x-2));t=Math.min(t,Math.floor(y-2));right=Math.max(right,Math.ceil(x+2));bottom=Math.max(bottom,Math.ceil(y+2));}const bounds:[number,number,number,number]=[l,t,right-l,bottom-t];bounds.forEach(finite);return{paths,circles,relationshipDots,icons,labels,unknown,bounds,viewBox:bounds.join(' '),importanceMarker,coreColor,radius:u.radius,status:u.empty?'empty':unknown.length?'unknown':'ready',statistics:raw?.statistics??d.statistics};
}
export function hyperFromRecord(base:HyperData,record:HyperRecord|null,options:HyperOptions):HyperData{validate(base);const d=structuredClone(base),v=derive(record,options);Object.assign(d,v);d.inputKind='course-data';d.record=record===null?null:structuredClone(record);d.options=structuredClone(options);hyperGeometry(d);return d;}
