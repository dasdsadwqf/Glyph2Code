import{annularPath,polar}from'../_shared/smartadp.ts';
export interface TopicUncertaintyRecord{id:string;corpora:string[]|null;uncertaintyCost:number|null}
export interface TopicUncertaintyOptions{corpora:{id:string;color:string}[];costDomain:[number,number];angleRange:[number,number];startAngle:number;uncertaintyCenter:number;showUncertainty:boolean}
export interface TopicUncertaintyData{
 inputKind:'display-proxy'|'record';frame:[number,number];center:[number,number];radius:number;
 display:{sectors:{id:string;fraction:number;color:string}[];startAngle:number;sliderAngles:[number,number]|null};record:TopicUncertaintyRecord|null;options:TopicUncertaintyOptions|null;
 arcRadius:number;arcWidth:number;arcRange:[number,number];sliderTipRadius:number;sliderLength:number;sliderWidth:number;uncertaintyColor:string;stateSize:number;softness:number;
 background?:string|null;reference?:[number,number,number,number];atlasSize?:[number,number];sourceEvidence?:any;
}
const finite=(x:unknown):x is number=>typeof x==='number'&&Number.isFinite(x),id=(x:unknown)=>typeof x==='string'&&!!x.trim(),rgb=(x:unknown)=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x);
const pair=(x:unknown):x is[number,number]=>Array.isArray(x)&&x.length===2&&x.every(finite);
function validOptions(o:TopicUncertaintyOptions|null):asserts o is TopicUncertaintyOptions{if(!o||!Array.isArray(o.corpora)||!o.corpora.length||o.corpora.some(c=>!c||!id(c.id)||!rgb(c.color))||new Set(o.corpora.map(c=>c.id)).size!==o.corpora.length||!pair(o.costDomain)||o.costDomain[1]<=o.costDomain[0]||!finite(o.costDomain[1]-o.costDomain[0])||!pair(o.angleRange)||o.angleRange[0]<0||o.angleRange[1]>180||o.angleRange[1]<=o.angleRange[0]||!finite(o.startAngle)||!finite(o.uncertaintyCenter)||typeof o.showUncertainty!=='boolean')throw Error('Specify corpus IDs and colors, shared cost domain, angle range from 0 to 180 degrees, rotation and display switches.');}
export function topicUncertaintyGeometry(d:TopicUncertaintyData){
 if(!d||!['display-proxy','record'].includes(d.inputKind)||!pair(d.frame)||d.frame.some(x=>x<=0)||!pair(d.center)||![d.radius,d.arcRadius,d.arcWidth,d.sliderTipRadius,d.sliderLength,d.sliderWidth,d.stateSize].every(x=>finite(x)&&x>0)||!pair(d.arcRange)||d.arcRange[1]<=d.arcRange[0]||d.arcRange[1]-d.arcRange[0]>360||!finite(d.softness)||d.softness<0||!rgb(d.uncertaintyColor)||d.background!==undefined&&d.background!==null&&!rgb(d.background))throw Error('Invalid body, arc or slider dimensions, canvas, angular range, softening or color.');
 let status:'display-estimate'|'observed'|'unknown'|'empty'='display-estimate',membershipState:'display-estimate'|'observed'|'unknown'|'empty'='display-estimate',uncertaintyState:'display-estimate'|'observed'|'unknown'|'hidden'='display-estimate',sectors:{id:string;fraction:number;color:string}[]=[],start=0,angles:[number,number]|null=null,uncertaintyAngle:number|null=null;
 if(d.inputKind==='display-proxy'){
  const a=d.display;if(d.record!==null||d.options!==null||!a||!Array.isArray(a.sectors)||!a.sectors.length||a.sectors.some(s=>!s||!id(s.id)||!finite(s.fraction)||s.fraction<=0||s.fraction>1||!rgb(s.color))||new Set(a.sectors.map(s=>s.id)).size!==a.sectors.length||Math.abs(a.sectors.reduce((sum,s)=>sum+s.fraction,0)-1)>1e-8||!finite(a.startAngle)||!(a.sliderAngles===null||pair(a.sliderAngles)))throw Error('Estimates need separate sectors totaling 1 and a slider angle without raw statistics.');
  sectors=a.sectors.map(s=>({...s}));start=a.startAngle;angles=a.sliderAngles;if(angles===null)uncertaintyState='hidden';
 }else{
  validOptions(d.options);const o=d.options,r=d.record;start=o.startAngle;status='observed';membershipState='observed';uncertaintyState=o.showUncertainty?'observed':'hidden';
  if(r===null){status='unknown';membershipState='unknown';if(o.showUncertainty)uncertaintyState='unknown';}
  else{
   if(!r||!id(r.id)||!(r.corpora===null||Array.isArray(r.corpora))||!(r.uncertaintyCost===null||finite(r.uncertaintyCost)))throw Error('Each record needs an ID, an array of corpora or null and a finite cost or null.');
   if(r.corpora===null){membershipState='unknown';status='unknown';}
   else if(!r.corpora.length){membershipState='empty';status='empty';uncertaintyState='hidden';}
   else{
    if(new Set(r.corpora).size!==r.corpora.length||r.corpora.some(c=>!o.corpora.some(p=>p.id===c)))throw Error('Matched corpora must be unique and in the shared category list.');
    const found=o.corpora.filter(c=>r.corpora!.includes(c.id));sectors=found.map(c=>({...c,fraction:1/found.length}));
   }
   if(r.uncertaintyCost!==null&&(r.uncertaintyCost<o.costDomain[0]||r.uncertaintyCost>o.costDomain[1]))throw Error('Matching cost outside shared range. No automatic clipping or inverse fitting.');
   if(o.showUncertainty&&membershipState!=='empty'){
    if(r.uncertaintyCost===null){uncertaintyState='unknown';status='unknown';}
    else{uncertaintyAngle=o.angleRange[0]+(r.uncertaintyCost-o.costDomain[0])/(o.costDomain[1]-o.costDomain[0])*(o.angleRange[1]-o.angleRange[0]);angles=[o.uncertaintyCenter-uncertaintyAngle/2,o.uncertaintyCenter+uncertaintyAngle/2];}
   }
  }
 }
 const [cx,cy]=d.center;let sweep=start;const output=sectors.map(s=>{const a=sweep,b=a+360*s.fraction;sweep=b;const path=b-a>=360-1e-8?annularPath(cx,cy,d.radius,0,a,a+180)+' '+annularPath(cx,cy,d.radius,0,a+180,a+360):annularPath(cx,cy,d.radius,0,a,b);return{...s,start:a,end:b,path};});
 const sliders=(angles??[]).map(a=>{const tip=polar(cx,cy,d.sliderTipRadius,a),back=polar(cx,cy,d.sliderTipRadius+d.sliderLength,a),side=a*Math.PI/180;return{angle:a,points:[tip,{x:back.x-d.sliderWidth*Math.sin(side)/2,y:back.y+d.sliderWidth*Math.cos(side)/2},{x:back.x+d.sliderWidth*Math.sin(side)/2,y:back.y-d.sliderWidth*Math.cos(side)/2}]};});
 const arcStart=polar(cx,cy,d.arcRadius,d.arcRange[0]),arcEnd=polar(cx,cy,d.arcRadius,d.arcRange[1]);const arcPath=d.arcRange[1]-d.arcRange[0]===360?annularPath(cx,cy,d.arcRadius,d.arcRadius,d.arcRange[0],d.arcRange[0]+180)+' '+annularPath(cx,cy,d.arcRadius,d.arcRadius,d.arcRange[0]+180,d.arcRange[1]):`M ${arcStart.x} ${arcStart.y} A ${d.arcRadius} ${d.arcRadius} 0 ${d.arcRange[1]-d.arcRange[0]>180?1:0} 1 ${arcEnd.x} ${arcEnd.y}`;
 const markers:{channel:'membership'|'uncertainty';text:string;x:number;y:number}[]=[];
 if(membershipState==='empty'||membershipState==='unknown')markers.push({channel:'membership',text:membershipState==='empty'?'∅':'?',x:cx,y:cy});
 if(uncertaintyState==='unknown')markers.push({channel:'uncertainty',text:'?',x:cx,y:cy-d.arcRadius});
 const points:{x:number;y:number}[]=[{x:cx-d.radius,y:cy-d.radius},{x:cx+d.radius,y:cy+d.radius}];if(uncertaintyState!=='hidden'){for(let i=0;i<=36;i++)points.push(polar(cx,cy,d.arcRadius,d.arcRange[0]+(d.arcRange[1]-d.arcRange[0])*i/36));for(const s of sliders)points.push(...s.points);}for(const m of markers)points.push({x:m.x-d.stateSize,y:m.y-d.stateSize},{x:m.x+d.stateSize,y:m.y+d.stateSize});const pad=Math.max(d.arcWidth/2,1)+3*d.softness,left=Math.min(0,...points.map(p=>p.x-pad)),top=Math.min(0,...points.map(p=>p.y-pad)),right=Math.max(d.frame[0],...points.map(p=>p.x+pad)),bottom=Math.max(d.frame[1],...points.map(p=>p.y+pad)),viewBox:[number,number,number,number]=[left,top,right-left,bottom-top];if(!viewBox.every(finite))throw Error('Data produced nonfinite geometry.');
 return{status,membershipState,uncertaintyState,uncertaintyAngle,sectors:output,sliders,arcPath,showArc:uncertaintyState!=='hidden',markers,viewBox};
}
export function topicUncertaintyFromRecord(base:TopicUncertaintyData,record:TopicUncertaintyRecord|null,options:TopicUncertaintyOptions):TopicUncertaintyData{const d={...structuredClone(base),inputKind:'record' as const,record:structuredClone(record),options:structuredClone(options)};topicUncertaintyGeometry(d);return d;}
