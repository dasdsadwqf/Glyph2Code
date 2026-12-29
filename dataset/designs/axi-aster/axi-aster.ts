import{annularPath,polar}from'../_shared/smartadp.ts';
export interface AxiAsterRecord{recordId:string;fields:Record<string,number|null>}
export interface AxiAsterOptions{radiusBaseline:'center'|'hole';dimensions:{key:string;domain:[number,number];color:string}[]}
export interface AxiAsterPublicationSampling{authorSize:[number,number];nativeSize:[number,number];imageOrigin:[number,number];imageScale:[number,number];method:'box'|'lanczos'}
export interface AxiAsterData{inputKind:'display-proxy'|'record';frame:[number,number];center:[number,number];radius:number;hole:number;startAngle:number;values:(number|null)[];colors:string[];outlineColor:string;outlineWidth:number;spokeColor:string;spokeWidth:number;hubColor:string;background:string;opacity:number;softness?:number;missingColor:string;recordId:string;record:AxiAsterRecord|null;options:AxiAsterOptions|null;reference?:number[];atlasSize?:number[];sourceEvidence?:any;publicationSampling?:AxiAsterPublicationSampling}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);const rgb=(v:unknown):v is string=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v);const text=(v:unknown):v is string=>typeof v==='string'&&!!v.trim();
const pair=(v:unknown):v is[number,number]=>Array.isArray(v)&&v.length===2&&v.every(finite);
export function axiAsterFromRecord(base:AxiAsterData,record:AxiAsterRecord,options:AxiAsterOptions):AxiAsterData{const d={...base,inputKind:'record'as const,record:structuredClone(record),options:structuredClone(options)};delete d.publicationSampling;axiAsterGeometry(d);return d;}
export function axiAsterGeometry(d:AxiAsterData){
 if(!d||!['display-proxy','record'].includes(d.inputKind)||!pair(d.frame)||d.frame.some(v=>v<=0)||!pair(d.center)||![d.radius,d.hole,d.startAngle,d.outlineWidth,d.spokeWidth,d.opacity].every(finite)||d.radius<=0||d.hole<0||d.hole>=d.radius||d.outlineWidth<0||d.spokeWidth<0||d.opacity<0||d.opacity>1||![d.outlineColor,d.spokeColor,d.hubColor,d.background,d.missingColor].every(rgb))throw Error('Invalid Aster canvas, center, radii, stroke width, opacity or RGB color');
 if(!finite(d.softness??0)||(d.softness??0)<0)throw Error('Softening must be finite and nonnegative');
 let values=d.values,colors=d.colors,keys:string[]=[],recordId=d.recordId,raw:(number|null)[]=[],baseline:'center'|'hole'='center';
 if(d.inputKind==='record'){
  const r=d.record,o=d.options;
  if(!r||!text(r.recordId)||!r.fields||typeof r.fields!=='object'||Array.isArray(r.fields)||!o||!['center','hole'].includes(o.radiusBaseline)||!Array.isArray(o.dimensions)||!o.dimensions.length)throw Error('Provide a record ID, field dictionary, dimension domains and an explicit radius reference');
  const seen=new Set<string>();keys=[];colors=[];values=[];baseline=o.radiusBaseline;recordId=r.recordId;
  for(const dim of o.dimensions){
   if(!dim||!text(dim.key)||seen.has(dim.key)||!pair(dim.domain)||dim.domain[1]<=dim.domain[0]||!Number.isFinite(dim.domain[1]-dim.domain[0])||!rgb(dim.color))throw Error('Use unique dimension keys, increasing finite domains and RGB colors');seen.add(dim.key);keys.push(dim.key);colors.push(dim.color);
   if(!Object.hasOwn(r.fields,dim.key))throw Error('Missing field'+dim.key+'Use null explicitly for unknown');const v=r.fields[dim.key];
   if(v!==null&&(!finite(v)||v<dim.domain[0]||v>dim.domain[1]))throw Error('Fields must be in range. Use null for unknowns. No clipping');raw.push(v);values.push(v===null?null:(v-dim.domain[0])/(dim.domain[1]-dim.domain[0]));
  }
 }else{
  if(!text(recordId)||!Array.isArray(values)||!values.length||!values.every(v=>v===null||finite(v)&&v>=0&&v<=1)||!Array.isArray(colors)||colors.length!==values.length||!colors.every(rgb))throw Error('Use radii in 0–1 or null and one color per dimension');keys=values.map((_,i)=>'display-'+(i+1));raw=values.map(()=>null);
 }
 const angle=360/values.length,[cx,cy]=d.center;
 const path=(outer:number,inner:number,start:number,end:number)=>outer<=inner?'':end-start>=360-1e-10?annularPath(cx,cy,outer,inner,start,start+180)+annularPath(cx,cy,outer,inner,start+180,end):annularPath(cx,cy,outer,inner,start,end);
 const arc=(start:number,end:number)=>{const a=polar(cx,cy,d.radius,start),b=polar(cx,cy,d.radius,end);if(end-start>=360-1e-10){const m=polar(cx,cy,d.radius,start+180);return`M ${a.x} ${a.y} A ${d.radius} ${d.radius} 0 0 1 ${m.x} ${m.y} A ${d.radius} ${d.radius} 0 0 1 ${b.x} ${b.y}`;}return`M ${a.x} ${a.y} A ${d.radius} ${d.radius} 0 ${end-start>180?1:0} 1 ${b.x} ${b.y}`;};
 const sectors=values.map((v,i)=>{const start=d.startAngle+i*angle,end=start+angle,radius=v===null?null:baseline==='hole'?d.hole+(d.radius-d.hole)*v:d.radius*v;return{key:keys[i]!,index:i,rawValue:raw[i]!,normalized:v,start,end,radius,color:colors[i]!,path:radius===null?'':path(radius,d.hole,start,end),missingArc:v===null?arc(start,end):''};});
 const spokes=sectors.map(s=>{const end=polar(cx,cy,d.radius,s.start);return{x1:cx,y1:cy,x2:end.x,y2:end.y};});
 const pad=Math.max(d.outlineWidth,d.spokeWidth,values.some(v=>v===null)?2:0)/2+1+3*(d.softness??0),minX=Math.min(0,cx-d.radius-pad),minY=Math.min(0,cy-d.radius-pad),maxX=Math.max(d.frame[0],cx+d.radius+pad),maxY=Math.max(d.frame[1],cy+d.radius+pad);
 return{recordId,values,sectors,spokes,missingCount:values.filter(v=>v===null).length,inputValuesKnown:d.inputKind==='record',radiusBaseline:baseline,opacity:d.opacity,viewBox:[minX,minY,maxX-minX,maxY-minY]as[number,number,number,number]};
}
