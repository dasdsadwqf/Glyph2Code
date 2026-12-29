import {agentVisColor} from '../_shared/agent-vis.ts';
export interface EnsembleMode {id:string;meanDegrees:number;weight:number;circularStdDegrees:number}
export interface EnsembleModesRecord {id:string;distribution:{kind:'uniform'}|{kind:'mixture';components:EnsembleMode[]}|null}
export interface EnsembleModesOptions {style:'lobular'|'pie';maxLength:number;minLength:number;minOpening:number;maxOpening:number}
export interface DisplayMode {id:string;angle:number;radius:number;opening:number;style:'lobular'|'pie';roundness?:number}
export interface EnsembleModesData {
 inputKind:'display-proxy'|'record';frame:[number,number];center:[number,number];display:{modes:DisplayMode[];uniformRadius:number|null};
 record:EnsembleModesRecord|null;options:EnsembleModesOptions|null;
 members:{id:string;x:number|null;y:number|null;selected:boolean}[];
 illustrationVectors?:{angle:number;length:number;color:string;headLength:number;headWidth:number}[];
 anchorRadius:number;color:string;nearColor:string;contour:string;contourWidth:number;softness:number;stateSize:number;
 reference?:[number,number,number,number];atlasSize?:[number,number];sourceEvidence?:any;
}
const finite=(x:unknown):x is number=>typeof x==='number'&&Number.isFinite(x);
const id=(x:unknown)=>typeof x==='string'&&!!x.trim();const color=(x:unknown)=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x);
const angle=(x:number)=>((x%360)+360)%360,rad=(x:number)=>x*Math.PI/180;
function validOptions(o:EnsembleModesOptions|null):asserts o is EnsembleModesOptions {if(!o||!['lobular','pie'].includes(o.style)||![o.maxLength,o.minLength,o.minOpening,o.maxOpening].every(finite)||o.maxLength<=0||o.minLength<=0||o.minLength>o.maxLength||o.minOpening<=0||o.maxOpening>=180||o.maxOpening<o.minOpening)throw Error('Specify lobular or pie, positive reference and minimum lengths and opening angle limits between 0 and 180 degrees.');}
/** A procedural envelope, not an extracted outline. Narrow forms use a cubic petal;
 * wide forms smoothly approach a circular sector. The publication specifies channels,
 * but not the exact contour equation, so this declared construction is separate from its data. */
export function ensembleModePoints(m:DisplayMode,center:[number,number],scale=1){
 const a=rad(angle(m.angle+(m.style==='pie'?180:0))),r=m.radius*scale,k=Math.tan(rad(m.opening/2)),points:{x:number;y:number}[]=[];
 const put=(x:number,y:number)=>points.push({x:center[0]+x*Math.cos(a)+y*Math.sin(a),y:center[1]-x*Math.sin(a)+y*Math.cos(a)});
 put(0,0);
 if(m.style==='pie'){for(let i=0;i<=180;i++){const t=rad(-m.opening/2+m.opening*i/180);put(r*Math.cos(t),r*Math.sin(t));}}
 else {const side=(u:number)=>{if(u<=0||u>=1)return 0;const x=u*r;if(m.opening<=90)return k*x*(1-u**3)**(2/3);const p=m.roundness??4.3,b=Math.sqrt(Math.max(0,r*r-x*x)),q=k*x;return q*b/(q**p+b**p)**(1/p);};for(let i=0;i<=200;i++){const u=i/200;put(u*r,side(u));}for(let i=200;i>=0;i--){const u=i/200;put(u*r,-side(u));}}
 put(0,0);return points;
}
export function ensembleModesGeometry(d:EnsembleModesData){
 if(!d||!['display-proxy','record'].includes(d.inputKind)||!Array.isArray(d.frame)||d.frame.length!==2||!d.frame.every(x=>finite(x)&&x>0)||!Array.isArray(d.center)||d.center.length!==2||!d.center.every(finite)||![d.anchorRadius,d.contourWidth,d.softness].every(x=>finite(x)&&x>=0)||!finite(d.stateSize)||d.stateSize<=0||![d.color,d.nearColor,d.contour].every(color))throw Error('Invalid canvas, center, stroke width, anchor or explicit RGB value.');
 let status:'display-estimate'|'observed'|'unknown'|'empty'|'uniform'='display-estimate',modes:DisplayMode[]=[],uniformRadius:number|null=null;
 if(d.inputKind==='display-proxy'){
  if(d.record!==null||d.options!==null||!d.display||!Array.isArray(d.display.modes))throw Error('Keep measurements separate from unknown records. Set record/options to null.');
  modes=d.display.modes.map(m=>({...m}));uniformRadius=d.display.uniformRadius;
  if(uniformRadius!==null&&(!finite(uniformRadius)||uniformRadius<=0||modes.length))throw Error('Uniform distribution requires one positive-radius disc without directional components.');
  if(!modes.length&&uniformRadius===null)throw Error('Default display must include the complete subject.');
 }else{
  validOptions(d.options);const o=d.options,r=d.record;
  if(r===null)status='unknown';else{
   if(!r||!id(r.id)||!Object.hasOwn(r,'distribution'))throw Error('Specify ID and distribution for each record. Use null for unknown.');
   if(r.distribution===null)status='unknown';else if(r.distribution.kind==='uniform'){uniformRadius=o.maxLength;status='uniform';}
   else if(r.distribution.kind==='mixture'&&Array.isArray(r.distribution.components)){
    const cs=r.distribution.components;
    if(cs.some(c=>!c||!id(c.id)||!finite(c.meanDegrees)||!finite(c.weight)||c.weight<=0||!finite(c.circularStdDegrees)||c.circularStdDegrees<0))throw Error('Each mode needs a unique ID, finite direction, positive weight and nonnegative circular standard deviation. Use null for an unknown distribution.');
    if(new Set(cs.map(c=>c.id)).size!==cs.length)throw Error('Pattern IDs must be unique.');
    const max=Math.max(...cs.map(c=>c.weight));modes=cs.map(c=>({id:c.id,angle:angle(c.meanDegrees),radius:Math.max(o.minLength,o.maxLength*(c.weight/max)),opening:Math.max(o.minOpening,Math.min(o.maxOpening,c.circularStdDegrees*2)),style:o.style}));status=cs.length?'observed':'empty';
   }else throw Error('Distribution must be uniform or mixture.');
  }
 }
 if(modes.some(m=>!m||!id(m.id)||!finite(m.angle)||!finite(m.radius)||m.radius<=0||!finite(m.opening)||m.opening<=0||m.opening>=180||!['lobular','pie'].includes(m.style)||m.roundness!==undefined&&(!finite(m.roundness)||m.roundness<1||m.roundness>10))||new Set(modes.map(m=>m.id)).size!==modes.length)throw Error('Invalid display ID, direction, positive radius, opening angle or outline.');
 const output=modes.map(m=>({...m,angle:angle(m.angle),displayAngle:angle(m.angle+(m.style==='pie'?180:0)),points:ensembleModePoints(m,d.center)}));
 if(!Array.isArray(d.members)||new Set(d.members.map(m=>m.id)).size!==d.members.length)throw Error('Member vectors require an array of unique IDs.');
 const memberLength=d.inputKind==='record'?d.options!.maxLength:Math.max(uniformRadius??0,...modes.map(m=>m.radius));
 const members=d.members.map(m=>{if(!m||!id(m.id)||typeof m.selected!=='boolean'||!((m.x===null&&m.y===null)||(finite(m.x)&&finite(m.y))))throw Error('Each member needs a finite planar vector or two nulls and explicit selection status.');if(m.x===null||m.y===null)return{...m,state:'unknown',x2:null,y2:null};const norm=Math.hypot(m.x,m.y);if(!finite(norm))throw Error('Member vector length out of range.');if(norm===0)return{...m,state:'zero',x2:null,y2:null};return{...m,state:'observed',x2:d.center[0]+memberLength*m.x/norm,y2:d.center[1]-memberLength*m.y/norm};});
 const illustrationVectors=(d.illustrationVectors??[]).map(m=>{if(!m||!finite(m.angle)||!finite(m.length)||m.length<=0||!finite(m.headLength)||m.headLength<0||!finite(m.headWidth)||m.headWidth<0||!color(m.color))throw Error('Invalid illustrated member arrow parameters.');const a=rad(m.angle),x2=d.center[0]+m.length*Math.cos(a),y2=d.center[1]-m.length*Math.sin(a);return{...m,x2,y2,head:[{x:x2,y:y2},{x:x2-m.headLength*Math.cos(a)+m.headWidth*Math.sin(a)/2,y:y2+m.headLength*Math.sin(a)+m.headWidth*Math.cos(a)/2},{x:x2-m.headLength*Math.cos(a)-m.headWidth*Math.sin(a)/2,y:y2+m.headLength*Math.sin(a)-m.headWidth*Math.cos(a)/2}]};});
 const shades=Array.from({length:100},(_,i)=>({scale:1-i/100,color:agentVisColor([{at:0,color:d.color},{at:1,color:d.nearColor}],i/100)}));
 const pts=output.flatMap(m=>m.points);for(const m of members)if(m.x2!==null)pts.push({x:m.x2,y:m.y2!});for(const m of illustrationVectors)pts.push(...m.head);const extent=uniformRadius??((status==='unknown'||status==='empty')?d.stateSize:d.anchorRadius);pts.push({x:d.center[0]-extent,y:d.center[1]-extent},{x:d.center[0]+extent,y:d.center[1]+extent});const pad=Math.max(d.contourWidth/2,1)+3*d.softness,left=Math.min(0,...pts.map(p=>p.x-pad)),top=Math.min(0,...pts.map(p=>p.y-pad)),right=Math.max(d.frame[0],...pts.map(p=>p.x+pad)),bottom=Math.max(d.frame[1],...pts.map(p=>p.y+pad)),viewBox:[number,number,number,number]=[left,top,right-left,bottom-top];if(!viewBox.every(finite))throw Error('Input produces nonfinite geometry.');
 return{status,modes:output,uniformRadius,members,illustrationVectors,shades,viewBox};
}
export function ensembleModesFromRecord(base:EnsembleModesData,record:EnsembleModesRecord|null,options:EnsembleModesOptions):EnsembleModesData {const d={...structuredClone(base),inputKind:'record' as const,record:structuredClone(record),options:structuredClone(options),illustrationVectors:[]};ensembleModesGeometry(d);return d;}
