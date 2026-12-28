export type SpeechEmotion='happy'|'fear'|'angry'|'contempt'|'surprise'|'sad'|'disgust';
type Point=[number,number];
export interface SpeechTwinData {
 frame:Point;center:Point;equivalentRadius:number;arousal:number;teeth:number;phase:number;neutralShare:number;
 emotions:{emotion:SpeechEmotion;weight:number}[];valence:number;volume:number;gaze:Point;
 eyes:{center:Point;radius:number;pupilRadius:number}[];
 mouth:{y:number;span:number;bendScale:number;thin:number;thick:number};
 shoulders:{center:Point;width:number;tilt:number;arch:number;opacity:number;lineWidth:number};
 arms:{side:'left'|'right';shoulder?:Point;elbow:Point;wrist:Point;weight:number}[];
 positions:{point:Point;weight:number}[];positionFrame:{center:Point;scale:Point;radius:number;opacity?:number};
 /** An estimated display distribution, not recovered original video-frame counts. */
 positionDistribution?:{seed:number;count:number;components:{weight:number;mean:Point;covariance:[number,number,number]}[]};
 reference?:[number,number,number,number];atlasSize?:Point;sourceEvidence?:Record<string,unknown>;
}
export const speechEmotionColors:Record<SpeechEmotion,string>={happy:'#fdcf00',fear:'#af7dff',angry:'#ff6569',contempt:'#c04347',surprise:'#78e578',sad:'#48a3fe',disgust:'#44ac7b'};
const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,Number.isFinite(x)?x:a));
const tau=2*Math.PI;
function dimensions(d:SpeechTwinData){
 const n=Math.max(3,Math.round(d.teeth)),r=Math.max(1,d.equivalentRadius),requested=clamp(d.arousal,0,.97),share=clamp(d.neutralShare,.001,.98);
 const factor=requested<1e-7?Math.PI:n*Math.sin(Math.PI/n),area=r*r*factor,faceRadius=Math.sqrt(share*area/Math.PI);
 // Keep the neutral disk inside the valleys so every colored sector retains a well-defined area.
 const a=Math.min(requested,Math.max(0,(r*r-faceRadius**2)/(r*r+faceRadius**2)-1e-6)),root=r*Math.sqrt((1-a)/(1+a)),tip=r*Math.sqrt((1+a)/(1-a));
 return {n,r,area,faceRadius,root,tip,smooth:requested<1e-7};
}
export function speechTwinArea(d:SpeechTwinData,degrees:number){
 const z=dimensions(d),angle=degrees*Math.PI/180;
 if(z.smooth)return .5*(z.r**2-z.faceRadius**2)*angle;
 const step=Math.PI/z.n,triangle=.5*z.root*z.tip*Math.sin(step),phase=d.phase*Math.PI/180;
 function cumulative(t:number){
  const whole=Math.floor(t/step),part=t-whole*step,ra=whole%2===0?z.tip:z.root,rb=whole%2===0?z.root:z.tip;
  const radius=ra*rb*Math.sin(step)/(rb*Math.sin(step-part)+ra*Math.sin(part));
  return whole*triangle+.5*ra*radius*Math.sin(part);
 }
 return cumulative(angle-phase)-cumulative(-phase)-.5*z.faceRadius**2*angle;
}
const point=(r:number,a:number):Point=>[r*Math.cos(a),r*Math.sin(a)];
export function speechTwinPositions(d:SpeechTwinData){
 const p=d.positionFrame,distribution=d.positionDistribution;
 if(!distribution)return d.positions.map(v=>({x:p.center[0]+v.point[0]*p.scale[0],y:p.center[1]+v.point[1]*p.scale[1],opacity:clamp(v.weight,0,1),component:-1}));
 const components=distribution.components.map((c,i)=>({...c,index:i,weight:Math.max(0,c.weight)})).filter(c=>c.weight>0);
 const total=components.reduce((sum,c)=>sum+c.weight,0),count=Number.isFinite(distribution.count)?Math.max(0,Math.floor(distribution.count)):0;
 if(!total||!count)return [];
 let seed=distribution.seed|0;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;};
 return Array.from({length:count},()=>{
  const chosen=random()*total;let running=0;const c=components.find(c=>{running+=c.weight;return running>=chosen;})??components[components.length-1];
  const magnitude=Math.sqrt(-2*Math.log(Math.max(1e-12,random()))),angle=random()*tau,zx=magnitude*Math.cos(angle),zy=magnitude*Math.sin(angle);
  const xx=Math.max(0,c.covariance[0]),yy=Math.max(0,c.covariance[2]),limit=Math.sqrt(xx*yy),xy=clamp(c.covariance[1],-limit,limit),sx=Math.sqrt(xx);
  const x=c.mean[0]+sx*zx,y=c.mean[1]+(sx?xy/sx:0)*zx+Math.sqrt(Math.max(0,yy-(xx?xy*xy/xx:0)))*zy;
  return {x:p.center[0]+x*p.scale[0],y:p.center[1]+y*p.scale[1],opacity:clamp(p.opacity??.9,0,1),component:c.index};
 });
}
export function speechTwinGeometry(d:SpeechTwinData, autoExtent = false){
 const z=dimensions(d),[cx,cy]=d.center;
 const points=Array.from({length:z.smooth?144:z.n*2},(_,i)=>point(z.smooth?z.r:i%2?z.root:z.tip,(d.phase*Math.PI/180)+i*tau/(z.smooth?144:z.n*2)));
 const coloredArea=speechTwinArea(d,360),weight=d.emotions.reduce((s,e)=>s+Math.max(0,e.weight),0)||1;let cursor=0,start=0;
 const segments=d.emotions.map((e,i)=>{cursor+=Math.max(0,e.weight)/weight;let lo=start,hi=360;for(let k=0;k<35;k++){const mid=(lo+hi)/2;if(speechTwinArea(d,mid)<coloredArea*cursor)lo=mid;else hi=mid;}
  const end=i===d.emotions.length-1?360:(lo+hi)/2,s=start;start=end;const a=point(z.tip+1,s*Math.PI/180),b=point(z.tip+1,end*Math.PI/180);
  return {...e,start:s,end,color:speechEmotionColors[e.emotion],path:end-s>359.999?`M ${z.tip+1} 0 A ${z.tip+1} ${z.tip+1} 0 1 1 ${-z.tip-1} 0 A ${z.tip+1} ${z.tip+1} 0 1 1 ${z.tip+1} 0 Z`:`M 0 0 L ${a.join(' ')} A ${z.tip+1} ${z.tip+1} 0 ${end-s>180?1:0} 1 ${b.join(' ')} Z`};});
 const eyes=d.eyes.map(e=>{const radius=e.radius*z.faceRadius,pupilRadius=e.pupilRadius*z.faceRadius,limit=Math.max(0,radius-pupilRadius),gx=clamp(d.gaze[0],-1,1),gy=clamp(d.gaze[1],-1,1),norm=Math.max(1,Math.hypot(gx,gy));return {center:e.center.map(v=>v*z.faceRadius),radius,pupilRadius,pupil:[e.center[0]*z.faceRadius+limit*gx/norm,e.center[1]*z.faceRadius+limit*gy/norm]};});
 const m=d.mouth,span=m.span*z.faceRadius,y=m.y*z.faceRadius,bend=m.bendScale*z.faceRadius*clamp(d.valence,-1,1);
 const mouth={path:`M ${-span/2} ${y} Q 0 ${y+bend*2} ${span/2} ${y}`,width:z.faceRadius*(m.thin+(m.thick-m.thin)*clamp(d.volume,0,1))};
 const s=d.shoulders,w=s.width,global=(p:Point):Point=>[s.center[0]+w*p[0],s.center[1]+w*(p[1]+s.tilt*p[0])];
 const left=global([-.5,0]),right=global([.5,0]),arch=global([0,s.arch]);
 const shoulders=`M ${left.join(' ')} Q ${arch[0]} ${arch[1]*2-s.center[1]} ${right.join(' ')}`;
 const arms=d.arms.map(a=>{const start=global(a.shoulder??[a.side==='left'?-.5:.5,0]),elbow=global(a.elbow),end=global(a.wrist);
  const c1=start.map((v,i)=>v+(elbow[i]-v)/3),c2=elbow.map((v,i)=>v-(end[i]-start[i])/6),c3=elbow.map((v,i)=>v+(end[i]-start[i])/6),c4=end.map((v,i)=>v-(v-elbow[i])/3);
  return {...a,path:`M ${start.join(' ')} C ${c1.join(' ')} ${c2.join(' ')} ${elbow.join(' ')} C ${c3.join(' ')} ${c4.join(' ')} ${end.join(' ')}`,opacity:clamp(a.weight,0,1),points:[start,c1,c2,elbow,c3,c4,end]};});
 const positions=speechTwinPositions(d);
 let l=Math.min(0,cx-z.tip-2),t=Math.min(0,cy-z.tip-2),r=Math.max(d.frame[0],cx+z.tip+2),b=Math.max(d.frame[1],cy+z.tip+2);
 if (autoExtent) {
  const include = (x:number,y:number,pad:number) => {
   l=Math.min(l,x-pad);t=Math.min(t,y-pad);r=Math.max(r,x+pad);b=Math.max(b,y+pad);
  };
  const stroke=s.lineWidth/2;
  if (s.opacity>0) {
   include(...left,stroke); include(arch[0],arch[1]*2-s.center[1],stroke); include(...right,stroke);
  }
  for (const arm of arms) if (arm.opacity>0) {
   for (const p of arm.points) include(p[0]!,p[1]!,stroke);
  }
  for (const p of positions) if (p.opacity>0) include(p.x,p.y,d.positionFrame.radius);
 }
 return {...z,points,polygon:points.map(p=>p.join(',')).join(' '),segments,coloredArea,eyes,mouth,shoulders,arms,positions,viewport:[l,t,r-l,b-t]};
}
