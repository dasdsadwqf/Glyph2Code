import{conceptThreadGeometry,type ConceptThreadData}from'../_shared/concept-thread.ts';
type Pair=[number,number];type Mode='career'|'domain'|'sector'|'careerline-domain';
export interface AcSeekerCategory{id:string;label:string;color:string}
export interface AcSeekerMember{id:string;title?:string;citation?:string;domain?:string;sector?:string}
export interface AcSeekerRecord{members:AcSeekerMember[];subjectTitle?:string}
export interface AcSeekerData{inputKind:'display-proxy'|'record';mode:Mode;frame:Pair;center:Pair;radius:number;holeRatio:number;splitRatio:number;subjectRatio:number;startAngle:number;borderWidth:number;titleCategories:AcSeekerCategory[];citationCategories:AcSeekerCategory[];citationOrderByTitle?:string[][];domainCategories:AcSeekerCategory[];sectorCategories:AcSeekerCategory[];joint:number[][];values:number[];subjectTitleId:string|null;record:AcSeekerRecord|null;reference?:[number,number,number,number];atlasSize?:Pair;sourceEvidence?:any}
export interface AcSeekerSector{id:string;channel:'title'|'citation'|'domain'|'sector';parent:string|null;category:string;value:number;start:number;end:number;inner:number;outer:number;color:string}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
function categories(v:unknown,n?:number):asserts v is AcSeekerCategory[]{if(!Array.isArray(v)||!v.length||n!==undefined&&v.length!==n||v.some(c=>!c||typeof c.id!=='string'||!c.id.trim()||typeof c.label!=='string'||!c.label.trim()||typeof c.color!=='string'||!/^#[\da-f]{6}$/i.test(c.color))||new Set(v.map(c=>c.id)).size!==v.length)throw Error('Categories require unique IDs, names and six-digit RGB values. The original rank and citation dimensions have 3 and 5 levels respectively');}
function weights(v:unknown,n:number):asserts v is number[]{if(!Array.isArray(v)||v.length!==n||v.some(x=>!finite(x)||x<0)||!finite(v.reduce((s,x)=>s+x,0)))throw Error('Match category dimensions. Require all weights nonnegative with finite sum. Never impute zero');}
export function acseekerFromRecord(base:AcSeekerData,record:AcSeekerRecord):AcSeekerData{const d:AcSeekerData={...base,inputKind:'record',record:structuredClone(record)};const g=acseekerGeometry(d);return{...d,joint:g.joint.map(r=>[...r]),values:[...g.values],subjectTitleId:g.subject?.title??null};}
export function acseekerGeometry(d:AcSeekerData){
 if(!d||!['display-proxy','record'].includes(d.inputKind)||!['career','domain','sector','careerline-domain'].includes(d.mode)||!Array.isArray(d.frame)||d.frame.length!==2||!d.frame.every(v=>finite(v)&&v>0)||!Array.isArray(d.center)||d.center.length!==2||!d.center.every(finite)||![d.radius,d.holeRatio,d.splitRatio,d.subjectRatio,d.startAngle,d.borderWidth].every(finite)||d.radius<=0||d.holeRatio<=0||d.splitRatio<=d.holeRatio||d.splitRatio>=1||d.subjectRatio<0||d.subjectRatio>=d.holeRatio||d.borderWidth<0)throw Error('Invalid ring canvas, radius, layers or stroke parameters');
 categories(d.titleCategories,3);categories(d.citationCategories,5);categories(d.domainCategories);categories(d.sectorCategories,3);if(!['academia','industry','government'].every(id=>d.sectorCategories.some(c=>c.id===id)))throw Error('Social sectors must explicitly include academia, industry and government');
 const orders=d.citationOrderByTitle??d.titleCategories.map(()=>d.citationCategories.map(c=>c.id));if(d.citationOrderByTitle!==undefined&&(!Array.isArray(d.citationOrderByTitle)||d.citationOrderByTitle.length!==3||d.citationOrderByTitle.some(row=>!Array.isArray(row)||row.length!==5||new Set(row).size!==5||row.some(id=>!d.citationCategories.some(c=>c.id===id)))))throw Error('Specify all five citation levels for each rank in order without duplicates or omissions');
 const isCareer=d.mode==='career',kind=d.mode==='sector'?'sector':'domain',cats=kind==='sector'?d.sectorCategories:d.domainCategories;
 let joint=d.joint,values=d.values,subjectTitle=d.subjectTitleId;
 if(d.inputKind==='record'){
  const r=d.record;if(!r||!Array.isArray(r.members)||r.members.some(m=>!m||typeof m.id!=='string'||!m.id.trim())||new Set(r.members.map(m=>m.id)).size!==r.members.length)throw Error('Researcher records must be complete with unique IDs. An empty array denotes a known empty group');
  joint=Array.from({length:3},()=>Array(5).fill(0));values=Array(cats.length).fill(0);
  for(const m of r.members){
   if(isCareer){const i=d.titleCategories.findIndex(c=>c.id===m.title),j=d.citationCategories.findIndex(c=>c.id===m.citation);if(i<0||j<0)throw Error('Provide each researcher’s rank and citation level explicitly. Never infer missing categories');joint[i]![j]!++;}
   else{const i=cats.findIndex(c=>c.id===m[kind]);if(i<0)throw Error('Each researcher needs a field or social sector from the category list');values[i]!++;}
  }
  subjectTitle=r.subjectTitle??null;
 }
 if(isCareer){if(!Array.isArray(joint)||joint.length!==3)throw Error('Joint distribution must be a 3×5 matrix');for(const row of joint)weights(row,5);values=joint.map(row=>row.reduce((a,b)=>a+b,0));}else{weights(values,cats.length);joint=[];}
 const total=values.reduce((a,b)=>a+b,0);if(!finite(total))throw Error('Weight sum overflow');const sectors:AcSeekerSector[]=[];const radius=d.radius,hole=radius*d.holeRatio,split=radius*d.splitRatio;
 function add(channel:AcSeekerSector['channel'],category:AcSeekerCategory,parent:string|null,value:number,start:number,end:number,inner:number,outer:number){if(value>0)sectors.push({id:JSON.stringify([channel,parent,category.id]),channel,parent,category:category.id,value,start,end,inner,outer,color:category.color});}
 let accumulated=0;
 if(total>0)for(const[i,value]of values.entries()){
  const start=d.startAngle+accumulated/total*360;accumulated+=value;const end=d.startAngle+accumulated/total*360;
  if(isCareer){const parent=d.titleCategories[i]!;add('title',parent,null,value,start,end,hole,split);let childStart=start;for(const id of orders[i]!){const j=d.citationCategories.findIndex(c=>c.id===id),v=joint[i]![j]!;const childEnd=childStart+v/total*360;add('citation',d.citationCategories[j]!,parent.id,v,childStart,childEnd,split,radius);childStart=childEnd;}}
  else add(kind,cats[i]!,null,value,start,end,hole,radius);
 }
 let subject:{title:string;fill:string;radius:number;x:number;y:number}|null=null;
 if(d.mode==='careerline-domain'){const cat=d.titleCategories.find(c=>c.id===subjectTitle);if(!cat)throw Error('Specify the central career level explicitly without inferring it from coauthors');subject={title:cat.id,fill:cat.color,radius:radius*d.subjectRatio,x:d.center[0],y:d.center[1]};}
 const body:ConceptThreadData={inputKind:'display-proxy',mode:'pie',frame:d.frame,center:d.center,radius:1,aspect:1,color:'#ffffff',signal:[],timeDomain:[0,1],valueDomain:[0,1],plot:[-1,.5,2,1],interpolation:'linear',lineColor:'#ffffff',lineWidth:0,sectors:sectors.map(s=>({id:s.id,channel:s.channel==='title'?'style':'subconcept',start:s.start,end:s.end,inner:s.inner,outer:s.outer,color:s.color})),separation:d.borderWidth,contour:[],contourBase:0,contourAmplitude:0,contourRotation:0,contourWidth:0,contourColor:'#ffffff',record:null,options:null};const bodyGeometry=conceptThreadGeometry(body);return{total,emptyGroup:total===0,joint,values,sectors,subject,body,bodyGeometry,viewBox:bodyGeometry.viewBox};
}
