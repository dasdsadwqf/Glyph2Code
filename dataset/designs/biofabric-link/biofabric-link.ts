import{barGeometry}from'../_shared/biofabric-bars.ts';
import{arrowPath}from'../_shared/pose-coach.ts';
import{agentVisColor}from'../_shared/agent-vis.ts';
type P=[number,number];type Domain=[number,number];
type SymbolKind='star'|'diamond'|'circle'|'none'|'unknown';
type Direction='forward'|'reverse'|'both'|'none';
export interface BiofabricLinkRecord{id:string;source:string;target:string;value:number|null;values:(number|null)[];category:string|null;direction:Direction;from?:P;to?:P}
export interface LinkDomains{value:Domain;attributes:{domain:Domain;color:string}[]}
export interface BiofabricLinkData{
 inputKind:'schema'|'edge-data';kind:'line'|'gradient'|'dash'|'parallel'|'curves'|'wave'|'dots'|'opacity'|'arrow'|'blur'|'taper'|'symbol'|'bars';
 frame:P;from:P;to:P;nodeRadius:number;nodeColor:string;color:string;gradientEnd:string;palette:string[];value:number|null;values:(number|null)[];direction:Direction;symbol:SymbolKind;empty:boolean;unknownCategory:boolean;
 categoryStyles:Record<string,{color:string;symbol:SymbolKind}>;
 style:{width:Domain;plainWidth:number;strandWidth:number;parallelStep:number;curveAnchor:number;curveControl:Domain;curveY:Domain;curveInset:number;waveAmplitude:number;waveSteps:number;dashPeriod:number;dashPhase?:number;dotRadius:number;dotCount:number;blurMax:number;taperWidth:number;taperShift?:number;headLength:number;headWidth:number;barMax:number;barHeight:number;barStep:number;symbolRadius:number;symbolInner:number;symbolOffset?:P;contextColor:string};
 observation:{record:BiofabricLinkRecord|null;domains:LinkDomains;clipped:{value:boolean;values:boolean[]}}|null;
 reference?:[number,number,number,number];atlasSize?:P;sourceEvidence?:any;
}
const kinds=['line','gradient','dash','parallel','curves','wave','dots','opacity','arrow','blur','taper','symbol','bars'],directions=['forward','reverse','both','none'],symbols=['star','diamond','circle','none','unknown'];
const finite=(v:number)=>{if(typeof v!=='number'||!Number.isFinite(v))throw Error('Provide a finite value');};
const color=(v:string)=>{if(typeof v!=='string'||!/^#[\da-f]{6}$/i.test(v))throw Error('Use #RRGGBB colors');};
const pair=(p:readonly number[])=>{if(!Array.isArray(p)||p.length!==2)throw Error('Provide two-dimensional coordinates or ranges');p.forEach(finite);};
const fraction=(v:number|null)=>{if(v!==null){finite(v);if(v<0||v>1)throw Error('Display values must lie in 0–1 or be null');}};
function validate(d:BiofabricLinkData){
 if(!d||!kinds.includes(d.kind)||!['schema','edge-data'].includes(d.inputKind)||!directions.includes(d.direction)||!symbols.includes(d.symbol))throw Error('Invalid connection encoding structure');
 [d.frame,d.from,d.to].forEach(pair);if(d.frame.some(v=>v<=0)||Math.hypot(d.to[0]-d.from[0],d.to[1]-d.from[1])===0)throw Error('Canvas dimensions must be positive and endpoints distinct');finite(d.nodeRadius);if(d.nodeRadius<=0)throw Error('Node radius must be positive');
 [d.nodeColor,d.color,d.gradientEnd,d.style?.contextColor].forEach(color);if(!Array.isArray(d.values)||!Array.isArray(d.palette))throw Error('Attributes and palette must be arrays');fraction(d.value);d.values.forEach(fraction);d.palette.forEach(color);if(['parallel','curves','bars'].includes(d.kind)&&d.palette.length<d.values.length)throw Error('Each attribute needs an explicit color');
 if(typeof d.empty!=='boolean'||typeof d.unknownCategory!=='boolean')throw Error('Invalid empty record or unknown category state');
 const s=d.style;if(!s)throw Error('Missing display settings');[s.width,s.curveControl,s.curveY].forEach(pair);if(s.width[0]<0||s.width[1]<s.width[0]||s.curveControl.some(v=>v<0)||s.curveY.some(v=>v<0||v>1)||s.curveY[1]<s.curveY[0])throw Error('Invalid width or curve settings');
 for(const k of['plainWidth','strandWidth','parallelStep','curveAnchor','curveInset','waveAmplitude','dashPeriod','dotRadius','blurMax','taperWidth','headLength','headWidth','barMax','barHeight','barStep','symbolRadius','symbolInner']as const){finite(s[k]);if(s[k]<0)throw Error('Display dimensions cannot be negative');}
 if(!s.plainWidth||!s.dashPeriod||s.symbolInner>1||!Number.isInteger(s.waveSteps)||s.waveSteps<1||!Number.isInteger(s.dotCount)||s.dotCount<0)throw Error('Invalid stroke width, period or count');
 if(s.dashPhase!==undefined)finite(s.dashPhase);if(s.taperShift!==undefined)finite(s.taperShift);if(s.symbolOffset!==undefined)pair(s.symbolOffset);
 for(const c of Object.values(d.categoryStyles??{})){color(c.color);if(!symbols.includes(c.symbol))throw Error('Invalid category symbol');}
}
export function biofabricLinkGeometry(d:BiofabricLinkData){
 validate(d);const s=d.style,dx=d.to[0]-d.from[0],dy=d.to[1]-d.from[1],length=Math.hypot(dx,dy),value=d.value??0;
 const multi=['parallel','curves','bars'].includes(d.kind),unknown=!d.empty&&(!multi&&(d.value===null||d.unknownCategory)||d.kind==='symbol'&&d.symbol==='unknown');
 const angle=Math.atan2(dy,dx)*180/Math.PI-90,world=(p:P):P=>[d.from[0]+dy/length*p[0]+dx/length*p[1],d.from[1]-dx/length*p[0]+dy/length*p[1]];
 const paths:{d:string;width:number;color:string;cap:'butt'|'round';gradient?:boolean}[]=[],polygons:{points:P[];color:string}[]=[],dots:{point:P;radius:number;color:string}[]=[],bars:{x:number;y:number;width:number;height:number;color:string}[]=[],unknownMarks:P[]=[];
 const support:P[]=[],opacity=d.kind==='opacity'&&!unknown?value:1,blur=d.kind==='blur'&&!unknown?s.blurMax*value:0;
 const add=(path:string,width:number,c=d.color,points:P[]=[[0,0],[0,length]],cap:'butt'|'round'='butt',gradient=false)=>{if(width<=0)return;paths.push({d:path,width,color:c,cap,gradient});const pad=width/2+blur*4;for(const p of points)support.push([p[0]-pad,p[1]-pad],[p[0]+pad,p[1]+pad]);};
 const straight=(width=s.plainWidth,c=d.color)=>add(`M0 0L0 ${length}`,width,c);
 const polygon=(points:P[],c=d.color)=>{polygons.push({points,color:c});support.push(...points);};
 const mark=(p:P)=>{unknownMarks.push(p);support.push([p[0]-10,p[1]-10],[p[0]+10,p[1]+10]);};
 if(!d.empty){
  if(unknown){straight(Math.min(2,s.plainWidth),'#a0a0a0');mark([0,length/2]);}
  else if(d.kind==='line')straight(s.width[0]+(s.width[1]-s.width[0])*value);
  else if(d.kind==='gradient')add(`M0 0L0 ${length}`,s.plainWidth,d.color,undefined,'butt',true);
  else if(d.kind==='dash'){
   const phase=((s.dashPhase??0)%s.dashPeriod+s.dashPeriod)%s.dashPeriod;
   if(value>0)for(let at=-phase;at<length;at+=s.dashPeriod){const from=Math.max(0,at),to=Math.min(length,at+s.dashPeriod*value);if(to>from)add(`M0 ${from}L0 ${to}`,s.plainWidth,d.color,[[0,from],[0,to]]);}
  }else if(d.kind==='parallel'||d.kind==='curves'){
   for(const[i,v]of d.values.entries()){
    const c=d.palette[i],side=i%2?1:-1,tier=Math.floor(i/2)+1;
    if(v===null){mark([(i-(d.values.length-1)/2)*s.parallelStep,length/2]);continue;}
    if(d.kind==='parallel'){const x=(i-(d.values.length-1)/2)*s.parallelStep;add(`M${x} 0L${x} ${length}`,s.strandWidth*v,c,[[x,0],[x,length]]);}
    else{const a=side*tier*s.curveAnchor*v,b=side*tier*s.curveControl[0]*v,e=side*tier*s.curveControl[1]*v,inset=Math.min(s.curveInset,length*.1),start=i%2?inset*.5:0,end=length-inset+start,ys=[start+(end-start)*s.curveY[0],start+(end-start)*s.curveY[1]],points:P[]=[[0,0],[a,start],[b,ys[0]],[e,ys[1]],[a,end],[0,length]];add(`M0 0L${a} ${start}C${b} ${ys[0]} ${e} ${ys[1]} ${a} ${end}L0 ${length}`,s.plainWidth,c,points);}
   }
   if(!paths.length&&!unknownMarks.length)straight(1,s.contextColor);
  }else if(d.kind==='wave'){
   const amplitude=s.waveAmplitude*value,step=length/s.waveSteps;let x=amplitude,path=`M0 0L${x} 0`;const points:P[]=[[0,0],[x,0]];
   for(let i=0;i<s.waveSteps;i++){const nx=-x,y=i*step,middle=y+step/2;path+=`C${x} ${middle} ${nx} ${middle} ${nx} ${y+step}`;points.push([x,middle],[nx,middle],[nx,y+step]);x=nx;}path+=`L0 ${length}`;points.push([0,length]);add(path,s.plainWidth,d.color,points);
  }else if(d.kind==='dots'){
   const count=Math.round(value*s.dotCount);for(let i=0;i<count;i++){const p:P=[0,count===1?length/2:length*i/(count-1)];dots.push({point:p,radius:s.dotRadius,color:d.color});support.push([p[0]-s.dotRadius,p[1]-s.dotRadius],[p[0]+s.dotRadius,p[1]+s.dotRadius]);}
  }else if(d.kind==='opacity'||d.kind==='blur')straight();
  else if(d.kind==='arrow'){
   const width=s.width[0]+(s.width[1]-s.width[0])*value;
   if(d.direction==='none'||length<=d.nodeRadius*2)straight(width);
   else for(const sign of(d.direction==='both'?[1,-1]:[d.direction==='reverse'?-1:1])){
    const a:P=[0,sign>0?0:length],b:P=[0,sign>0?length-d.nodeRadius:d.nodeRadius],head=Math.min(s.headLength,(length-d.nodeRadius)*.72),scale=head/.25;
    if(scale<=0){straight(width);continue;}const ar=arrowPath([a.map(x=>x/scale)as P,b.map(x=>x/scale)as P],s.headWidth/(1.92*scale));
    const points=(str:string)=>str.split(' ').map(p=>p.split(',').map(x=>Number(x)*scale)as P),line=points(ar.line);add('M'+line.map(p=>p.join(' ')).join('L'),width,d.color,line);polygon(points(ar.tip));
   }
  }else if(d.kind==='taper'){
   const wide=s.taperWidth,narrow=wide*(1-value),a=d.direction==='reverse'?narrow:wide,b=d.direction==='reverse'?wide:narrow,shift=(s.taperShift??0)*(d.direction==='reverse'?-1:1);polygon([[-a/2,shift],[a/2,shift],[b/2,length+shift],[-b/2,length+shift]]);
  }else if(d.kind==='symbol'||d.kind==='bars'){
   straight(s.plainWidth,s.contextColor);
   if(d.kind==='symbol'&&d.symbol!=='none'){
    const r=s.symbolRadius*value,cx=s.symbolOffset?.[0]??0,cy=length/2+(s.symbolOffset?.[1]??0);if(d.symbol==='circle'){dots.push({point:[cx,cy],radius:r,color:d.color});support.push([cx-r,cy-r],[cx+r,cy+r]);}
    else if(r>0){const n=d.symbol==='star'?10:4;polygon(Array.from({length:n},(_,i):P=>{const a=-Math.PI/2+i*2*Math.PI/n,rad=d.symbol==='star'&&i%2?s.symbolInner*r:r;return[cx+rad*Math.cos(a),cy+rad*Math.sin(a)];}));}
   }else if(d.kind==='bars'){
    const n=d.values.length,available=Math.max(0,length-d.nodeRadius*2),height=Math.min(s.barHeight,available/Math.max(1,n)*.85),step=n>1?Math.min(s.barStep,Math.max(0,(available-height)/(n-1))):0;
    for(const[i,v]of d.values.entries()){const y=length/2+(i-(n-1)/2)*step;if(v===null){mark([0,y]);continue;}const b=barGeometry('embedded',{value:v*s.barMax,x:0,y:y-height/2,thickness:height,color:d.palette[i]});bars.push({...b,color:d.palette[i]});support.push([b.x,b.y],[b.x+b.width,b.y+b.height]);}
   }
  }
 }
 const nodes=d.empty?[]:[{point:[0,0]as P,radius:d.nodeRadius,color:d.nodeColor},{point:[0,length]as P,radius:d.nodeRadius,color:d.nodeColor}];
 for(const n of nodes)support.push([n.point[0]-n.radius,n.point[1]-n.radius],[n.point[0]+n.radius,n.point[1]+n.radius]);
 const all:P[]=[[0,0],[...d.frame]as P];
 if(support.length){const x=support.map(p=>p[0]),y=support.map(p=>p[1]),l=Math.min(...x),r=Math.max(...x),t=Math.min(...y),b=Math.max(...y);for(const p of[[l,t],[l,b],[r,t],[r,b]]as P[])all.push(world(p));}
 const xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),left=Math.min(...xs),top=Math.min(...ys),right=Math.max(...xs),bottom=Math.max(...ys),bounds:[number,number,number,number]=[left,top,right-left,bottom-top];
 const localX=support.map(p=>p[0]),localY=support.map(p=>p[1]),filterBox:[number,number,number,number]=support.length?[Math.min(...localX),Math.min(...localY),Math.max(...localX)-Math.min(...localX),Math.max(...localY)-Math.min(...localY)]:[0,0,1,1];
 return{length,worldNodes:d.empty?[]:[d.from,d.to],nodes,paths,polygons,dots,bars,unknownMarks,opacity,blur,gradient:d.kind==='gradient'&&!unknown,endColor:agentVisColor([{at:0,color:d.color},{at:1,color:d.gradientEnd}],value),transform:`translate(${d.from.join(' ')}) rotate(${angle})`,bounds,viewBox:bounds.join(' '),filterBox,status:d.empty?'empty':unknown||unknownMarks.length?'unknown':'ready'};
}
export function biofabricLinkFromRecord(base:BiofabricLinkData,record:BiofabricLinkRecord|null,domains:LinkDomains):BiofabricLinkData{
 validate(base);if(!domains||!Array.isArray(domains.attributes))throw Error('Provide primary values and per-attribute ranges');const domain=(p:Domain)=>{pair(p);if(p[1]<=p[0])throw Error('Scale range must increase');};domain(domains.value);for(const a of domains.attributes){domain(a.domain);color(a.color);}
 const d=structuredClone(base);d.inputKind='edge-data';d.values=[];d.palette=[];d.empty=record===null;d.unknownCategory=false;
 if(record===null){d.value=null;d.observation={record:null,domains:structuredClone(domains),clipped:{value:false,values:[]}};return d;}
 for(const s of[record.id,record.source,record.target])if(typeof s!=='string'||!s.trim())throw Error('Record and endpoint IDs must be nonempty');if(!directions.includes(record.direction)||!Array.isArray(record.values)||record.values.length!==domains.attributes.length)throw Error('Direction, attribute and range counts differ');
 const normalize=(v:number|null,p:Domain)=>{if(v===null)return{value:null,clipped:false};finite(v);return{value:Math.max(0,Math.min(1,(v-p[0])/(p[1]-p[0]))),clipped:v<p[0]||v>p[1]};};
 const main=normalize(record.value,domains.value),attrs=record.values.map((v,i)=>normalize(v,domains.attributes[i].domain));d.value=main.value;d.values=attrs.map(v=>v.value);d.palette=domains.attributes.map(v=>v.color);d.direction=record.direction;
 if(record.category===null){d.unknownCategory=true;d.symbol='unknown';d.color='#a0a0a0';}else{if(!Object.hasOwn(d.categoryStyles,record.category))throw Error('Category absent from the specified style sheet');const c=d.categoryStyles[record.category];d.color=c.color;d.symbol=c.symbol;}
 if(record.from){pair(record.from);d.from=[...record.from];}if(record.to){pair(record.to);d.to=[...record.to];}
 d.observation={record:structuredClone(record),domains:structuredClone(domains),clipped:{value:main.clipped,values:attrs.map(v=>v.clipped)}};validate(d);return d;
}
