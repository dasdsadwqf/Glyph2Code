import{tensorCamera}from'../_shared/general-tensor-3d.ts';
type V=[number,number,number];type Pair=[number,number];
export interface DiskArrowOptions{metric:'AAD'|'MAD'|'variance';directionMean:'unit-vector'|'vector';zeroDirection:'ignore'|'error';magnitudeScale:number;dispersionScale:number;diskScale:number;diskMapping:'radius'|'area';minDiskRadius:number;minHeadLength:number}
export interface DiskArrowMaterial{color:string;ambient:number;diffuse:number;specular:number;shininess:number}
export interface DiskArrowData{inputKind:'display-proxy'|'vectors';frame:Pair;tail:Pair;scale:number;axis:V;length:number;headLength:number;shaftRadius:number;headRadius:number;diskRadius:number;diskThickness:number;camera:V;phase:number;shaftSides:number;headSides:number;diskSides:number;smoothHead:boolean;smoothShaft:boolean;light:V;materials:{shaft:DiskArrowMaterial;head:DiskArrowMaterial;disk:DiskArrowMaterial};softness?:number;vectors:V[]|null;options:DiskArrowOptions|null;reference?:[number,number,number,number];atlasSize?:Pair;sourceEvidence?:any}
export interface DiskArrowPart{name:'shaft'|'head'|'disk';positions:V[];normals:V[];triangles:number[][]}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const dot=(a:V,b:V)=>a.reduce((s,v,i)=>s+v*b[i]!,0);
function vector(v:unknown,n:2):asserts v is Pair;
function vector(v:unknown,n?:3):asserts v is V;
function vector(v:unknown,n=3){if(!Array.isArray(v)||v.length!==n||!v.every(finite))throw Error('需要完整有限数值向量，缺失不当零');}
function unit(v:V):V{const r=Math.hypot(...v);if(!finite(r)||r===0)throw Error('向量范数须为有限非零值');return v.map(x=>x/r)as V;}
const median=(v:number[])=>{const s=[...v].sort((a,b)=>a-b),m=Math.floor(s.length/2);return s.length%2?s[m]!:(s[m-1]!+s[m]!)/2;};
function validateOptions(o:DiskArrowOptions|null):asserts o is DiskArrowOptions{if(!o||!['AAD','MAD','variance'].includes(o.metric)||!['unit-vector','vector'].includes(o.directionMean)||!['ignore','error'].includes(o.zeroDirection)||!['radius','area'].includes(o.diskMapping)||![o.magnitudeScale,o.dispersionScale,o.diskScale].every(v=>finite(v)&&v>0)||![o.minDiskRadius,o.minHeadLength].every(v=>finite(v)&&v>=0))throw Error('统计、方向平均、零方向、半径/面积规则及明确尺度均须提供');}
export function diskArrowSummary(vectors:V[],options:DiskArrowOptions){
 validateOptions(options);if(!Array.isArray(vectors))throw Error('vectors须为三维向量数组，空数组表示已知空组');vectors.forEach(v=>vector(v));const lengths=vectors.map(v=>Math.hypot(...v));if(!lengths.every(finite))throw Error('向量模长溢出');const count=vectors.length,ds=options.metric==='variance'?'radian-squared':'radian';
 if(!count)return{status:'empty'as const,count,directionSampleCount:0,magnitude:null,magnitudeDispersion:null,direction:null,directionDispersion:null,directionDispersionUnit:ds};
 const magnitude=lengths.reduce((s,x)=>s+x/count,0),magDeviations=lengths.map(x=>Math.abs(x-magnitude));const dispersion=(v:number[])=>options.metric==='variance'?v.reduce((s,x)=>s+x*x/v.length,0):options.metric==='AAD'?v.reduce((s,x)=>s+x/v.length,0):median(v);const magnitudeDispersion=dispersion(magDeviations);if(!finite(magnitude)||!finite(magnitudeDispersion))throw Error('幅值统计溢出');
 const valid=vectors.flatMap((v,i)=>{if(lengths[i]===0){if(options.zeroDirection==='error')throw Error('零向量方向未知，须明确忽略其方向；幅值仍保留');return[];}return[{vector:v,unit:v.map(x=>x/lengths[i]!)as V}];});const directionSampleCount=valid.length;
 if(magnitude===0)return{status:'zero'as const,count,directionSampleCount,magnitude,magnitudeDispersion,direction:null,directionDispersion:null,directionDispersionUnit:ds};
 const mean:V=[0,0,0];for(const p of valid){const v=options.directionMean==='unit-vector'?p.unit:p.vector;for(let k=0;k<3;k++)mean[k]!+=v[k]!/valid.length;}const r=Math.hypot(...mean),reference=options.directionMean==='unit-vector'?1:magnitude;
 if(r<=reference*1e-12)return{status:'ambiguous'as const,count,directionSampleCount,magnitude,magnitudeDispersion,direction:null,directionDispersion:null,directionDispersionUnit:ds};
 const direction=unit(mean),angles=valid.map(p=>Math.acos(Math.max(-1,Math.min(1,dot(p.unit,direction))))),directionDispersion=dispersion(angles);if(!finite(directionDispersion))throw Error('角度离散统计溢出');return{status:'ready'as const,count,directionSampleCount,magnitude,magnitudeDispersion,direction,directionDispersion,directionDispersionUnit:ds};
}
export function diskArrowFromVectors(base:DiskArrowData,vectors:V[],options:DiskArrowOptions):DiskArrowData{const d:DiskArrowData={...base,inputKind:'vectors',vectors:structuredClone(vectors),options:structuredClone(options)};diskArrowGeometry(d);return d;}
export function diskArrowGeometry(d:DiskArrowData){
 if(!d||!['display-proxy','vectors'].includes(d.inputKind))throw Error('数据来源无效');vector(d.frame,2);vector(d.tail,2);vector(d.camera);vector(d.light);if(d.frame.some(v=>v<=0||!Number.isInteger(v))||!finite(d.scale)||d.scale<=0||!Math.hypot(...d.light)||!finite(d.phase)||![d.shaftRadius,d.headRadius].every(v=>finite(v)&&v>0)||!finite(d.diskThickness)||d.diskThickness<0||![d.shaftSides,d.headSides,d.diskSides].every(v=>Number.isSafeInteger(v)&&v>=3&&v<=256)||typeof d.smoothHead!=='boolean'||typeof d.smoothShaft!=='boolean')throw Error('画布、尺度、几何分辨率、材质或光照参数无效');
 for(const key of['shaft','head','disk']as const){const m=d.materials?.[key];if(!m||typeof m.color!=='string'||!/^#[\da-f]{6}$/i.test(m.color)||![m.ambient,m.diffuse,m.specular].every(v=>finite(v)&&v>=0)||!finite(m.shininess)||m.shininess<1)throw Error('三部件须有明确颜色与有限非负材质参数');}
 const softness=d.softness===undefined?0:d.softness;if(!finite(softness)||softness<0)throw Error('显示柔化半径须为明确非负有限值');const summary=d.inputKind==='vectors'?diskArrowSummary(d.vectors!,d.options!):null;let status:'ready'|'empty'|'zero'|'ambiguous'=summary?.status??'ready',length=d.length,headLength=d.headLength,diskRadius=d.diskRadius,axis:V|null=d.axis,headClamped=false;
 if(summary){if(summary.status==='ready'){axis=summary.direction;length=summary.magnitude!*d.options!.magnitudeScale;const requested=Math.max(d.options!.minHeadLength,summary.magnitudeDispersion!*d.options!.dispersionScale);headLength=Math.min(length,requested);headClamped=requested>length;const measure=summary.directionDispersion!*d.options!.diskScale;diskRadius=Math.max(d.options!.minDiskRadius,d.options!.diskMapping==='radius'?measure:Math.sqrt(measure/Math.PI));}else{axis=null;length=summary.magnitude===null?0:summary.magnitude*d.options!.magnitudeScale;headLength=0;diskRadius=0;}}
 else{vector(axis);axis=unit(axis);if(![length,headLength,diskRadius].every(v=>finite(v)&&v>=0)||headLength>length)throw Error('显示长度和尾盘须非负，锥头不能超过总长；不静默截取');if(length===0)status='zero';}
 if(![length,headLength,diskRadius].every(finite))throw Error('统计映射溢出');const shaftLength=length-headLength,parts:DiskArrowPart[]=[],camera=tensorCamera(...d.camera);const tipVector=axis?camera(axis.map(v=>v*length)as V):[0,0,0];const tip:V=[d.tail[0]+tipVector[0]!*d.scale,d.tail[1]-tipVector[1]!*d.scale,tipVector[2]!];
 if(status==='ready'&&axis){
  const azimuth=Math.atan2(axis[1],axis[0]),polar=Math.acos(Math.max(-1,Math.min(1,axis[2]))),u:V=[Math.cos(azimuth)*Math.cos(polar),Math.sin(azimuth)*Math.cos(polar),-Math.sin(polar)],v:V=[-Math.sin(azimuth),Math.cos(azimuth),0];
  const radial=(phase:number):V=>u.map((x,k)=>x*Math.cos(phase)+v[k]!*Math.sin(phase))as V;
  function primitive(name:DiskArrowPart['name'],z0:number,z1:number,r0:number,r1:number,sides:number,smooth:boolean){
   const part:DiskArrowPart={name,positions:[],normals:[],triangles:[]};const vertex=(z:number,r:number,t:number,n:V)=>{const q=radial(t),p=axis!.map((x,k)=>x*z+q[k]!*r)as V;part.positions.push(camera(p)as V);part.normals.push(unit(camera(n)as V));return part.positions.length-1;};const phase=d.phase*Math.PI/180;
   if(z1!==z0)for(let i=0;i<sides;i++){
    const t0=phase+2*Math.PI*i/sides,t1=phase+2*Math.PI*(i+1)/sides,tm=(t0+t1)/2,normal=(t:number)=>{const q=radial(t),h=z1-z0,dr=r0-r1;return unit(q.map((x,k)=>x*h+axis![k]!*dr)as V);};const a=vertex(z0,r0,t0,normal(smooth?t0:tm)),b=vertex(z0,r0,t1,normal(smooth?t1:tm)),c=vertex(z1,r1,t1,normal(smooth?t1:tm)),e=vertex(z1,r1,t0,normal(smooth?t0:tm));part.triangles.push([a,b,c],[a,c,e]);
   }
   const caps=z0===z1?[{z:z0,r:r0,sign:camera(axis!)[2]>=0?1:-1}]:[{z:z0,r:r0,sign:-1},{z:z1,r:r1,sign:1}];for(const cap of caps){if(cap.r===0)continue;const n=axis!.map(x=>x*cap.sign)as V;for(let i=0;i<sides;i++){const a=vertex(cap.z,0,0,n),b=vertex(cap.z,cap.r,phase+2*Math.PI*i/sides,n),c=vertex(cap.z,cap.r,phase+2*Math.PI*(i+1)/sides,n);part.triangles.push([a,b,c]);}}
   parts.push(part);
  }
  if(diskRadius>0)primitive('disk',-d.diskThickness/2,d.diskThickness/2,diskRadius,diskRadius,d.diskSides,false);
  if(shaftLength>0)primitive('shaft',0,shaftLength,d.shaftRadius,d.shaftRadius,d.shaftSides,d.smoothShaft);
  if(headLength>0)primitive('head',shaftLength,length,d.headRadius,0,d.headSides,d.smoothHead);
 }
 const points=parts.flatMap(p=>p.positions.map(v=>[d.tail[0]+v[0]*d.scale,d.tail[1]-v[1]*d.scale]));const pad=Math.max(3,Math.ceil(3*softness)+1);let left=0,top=0,right=d.frame[0],bottom=d.frame[1];for(const p of points){if(!p.every(finite))throw Error('投影计算溢出');left=Math.min(left,Math.floor(p[0]!-pad));top=Math.min(top,Math.floor(p[1]!-pad));right=Math.max(right,Math.ceil(p[0]!+pad));bottom=Math.max(bottom,Math.ceil(p[1]!+pad));}const width=right-left,height=bottom-top;if(![width,height].every(finite)||width*height>16e6)throw Error('显示画布过大，请减小图形尺度');return{status,summary,length,headLength,shaftLength,diskRadius,axis,headClamped,parts,tip,softness,origin:[left,top]as Pair,width,height};
}
