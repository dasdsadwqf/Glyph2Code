import {polar} from '../_shared/smartadp.ts';import style from './octopus-rating-style.json' with {type:'json'};
export interface OctopusRatingData{
 frame:[number,number];center:[number,number];unit:number;values:number[];
 coloring:'score'|'sentiment';sentiment:'negative'|'neutral'|'positive';
 labels:{text:string;at:[number,number];size:number}[];tickSize:number;dotRadius:number;gridWidth:number;dotWidth:number;
 reference?:[number,number,number,number];atlasSize?:[number,number];
}
const clamp=(x:number)=>Math.max(1,Math.min(7,x));
const ramp=style.scoreRamp as [number,[number,number,number]][];
export function octopusScoreColor(value:number){const v=clamp(value);let i=0;while(i<ramp.length-2&&v>ramp[i+1]![0])i++;const [lo,a]=ramp[i]!,[hi,b]=ramp[i+1]!,t=Math.max(0,Math.min(1,(v-lo)/(hi-lo)));return 'rgb('+a.map((x,j)=>Math.round(x*(1-t)+b[j]!*t)).join(',')+')';}
const sentimentColors={negative:'#d55e00',neutral:'#999999',positive:'#009e73'};
function wedge(cx:number,cy:number,r:number,start:number,end:number){const a=polar(cx,cy,r,start),b=polar(cx,cy,r,end);return `M ${cx} ${cy} L ${a.x} ${a.y} A ${r} ${r} 0 0 1 ${b.x} ${b.y} Z`;}
export function octopusRatingGeometry(d:OctopusRatingData){
 if(d.values.length!==6||d.labels.length!==6)throw Error('Exactly six metric values and labels required');
 if(d.coloring!=='score'&&d.coloring!=='sentiment')throw Error('Unsupported rating color mode');
 if(!Object.hasOwn(sentimentColors,d.sentiment))throw Error('Unsupported sentiment category');
 if(![...d.values,...d.frame,...d.center,d.unit,d.tickSize,d.dotRadius,d.gridWidth,d.dotWidth,...d.labels.flatMap(l=>[...l.at,l.size])].every(Number.isFinite))throw Error('Rating and layout values must be finite');
 if([d.unit,...d.frame,d.tickSize,d.dotRadius,d.gridWidth,d.dotWidth,...d.labels.map(l=>l.size)].some(v=>v<=0))throw Error('Layout values must be positive');
 const values=d.values.map(clamp),mean=values.reduce((a,b)=>a+b,0)/6,[cx,cy]=d.center;
 const color=(v:number)=>d.coloring==='score'?octopusScoreColor(v):sentimentColors[d.sentiment];
 const arms=values.map((value,i)=>{const angle=-60+i*60,radius=value*d.unit;return {angle,radius,value,color:color(value),opacity:d.coloring==='score'?1:.1+.9*value/7,path:wedge(cx,cy,radius,angle-7.5,angle+7.5),dots:Array.from({length:Math.floor(value)},(_,j)=>polar(cx,cy,(j+1)*d.unit,angle))};});
 const centerColor=color(mean),root=Array.from({length:6},(_,i)=>wedge(cx,cy,d.unit,-90+i*60,-30+i*60));
 const rings=Array.from({length:7},(_,i)=>(i+1)*d.unit),spokes=arms.map(a=>polar(cx,cy,7*d.unit,a.angle));
 const labels=d.labels.map(l=>({text:l.text,x:cx+l.at[0]*d.unit,y:cy+l.at[1]*d.unit,fontSize:l.size}));
 const ticks=[1,4,7].map(value=>({value,x:cx,y:cy-value*d.unit+.359*d.tickSize}));
 const pad=d.gridWidth/2,loX=Math.min(0,Math.floor(cx-7*d.unit-pad)),loY=Math.min(0,Math.floor(cy-7*d.unit-pad)),hiX=Math.max(d.frame[0],Math.ceil(cx+7*d.unit+pad)),hiY=Math.max(d.frame[1],Math.ceil(cy+7*d.unit+pad));
 return {arms,mean,centerColor,centerOpacity:1,root,rings,spokes,labels,ticks,viewBox:[loX,loY,hiX-loX,hiY-loY] as [number,number,number,number]};
}
