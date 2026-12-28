import {polar,annularPath} from '../_shared/smartadp.ts';
export interface AspectNode{id:string;label:string;value:number;sentiment:number;children?:AspectNode[]}
interface Common{fontFamily?:string;frame:[number,number];center:[number,number];radius:number;reference?:[number,number,number,number];atlasSize?:[number,number]}
export type ControversyData=Common&({mode:'divergence';negativeFraction:number;ratings:number[];selected:boolean;ringWidth:number;gap:number;fontScale:number;words:{text:string;weight:number;at:[number,number]}[]}|{mode:'burst';bands:number[];tree:AspectNode;fontSize?:number});
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
export const ratingColors=['#a50026','#d73027','#f46d43','#fdae61','#fee08b','#d9ef8b','#a6d96a','#66bd63','#1a9850','#006837'];
export function aspectColor(value:number){const colors=[[222,49,41],[244,109,67],[253,174,97],[254,224,139],[255,231,140],[255,255,198],[217,239,139],[166,217,106],[102,189,99],[26,152,80],[0,104,55]];const u=clamp(value)*10,i=Math.min(9,Math.floor(u)),t=u-i;return 'rgb('+colors[i]!.map((v,j)=>Math.round(v*(1-t)+colors[i+1]![j]!*t)).join(',')+')';}
function sector(cx:number,cy:number,outer:number,inner:number,start:number,end:number){return end-start<359.999999?annularPath(cx,cy,outer,inner,start,end):annularPath(cx,cy,outer,inner,start,start+180)+' '+annularPath(cx,cy,outer,inner,start+180,end);}
export function aspectArc(cx:number,cy:number,r:number,start:number,end:number){const a=polar(cx,cy,r,start),b=polar(cx,cy,r,end),mid=polar(cx,cy,r,(start+end)/2);return end-start<359.999999?`M ${a.x} ${a.y} A ${r} ${r} 0 ${end-start>180?1:0} 1 ${b.x} ${b.y}`:`M ${a.x} ${a.y} A ${r} ${r} 0 1 1 ${mid.x} ${mid.y} A ${r} ${r} 0 1 1 ${b.x} ${b.y}`;}
export function controversyGeometry(d:ControversyData){
 if(d.mode!=='divergence'&&d.mode!=='burst')throw Error('Unsupported controversy mode');
 if(![...d.frame,...d.center,d.radius].every(Number.isFinite))throw Error('Display values must be finite');
 if(d.frame.some(x=>x<=0)||d.radius<=0)throw Error('Positive frame and radius required');
 const [cx,cy]=d.center,r=d.radius,pad=d.mode==='divergence'&&d.selected?3:0;
 const x=Math.min(0,Math.floor(cx-r-pad)),y=Math.min(0,Math.floor(cy-r-pad)),right=Math.max(d.frame[0],Math.ceil(cx+r+pad)),bottom=Math.max(d.frame[1],Math.ceil(cy+r+pad));const viewBox=[x,y,right-x,bottom-y] as [number,number,number,number];
 if(d.mode==='divergence'){
  if(![d.negativeFraction,d.ringWidth,d.gap,d.fontScale,...d.ratings,...d.words.flatMap(w=>[w.weight,...w.at])].every(Number.isFinite))throw Error('Distribution and word values must be finite');
  if(d.ratings.length!==10||d.ratings.some(x=>x<0))throw Error('Ten non-negative rating counts required');
  const sum=d.ratings.reduce((a,b)=>a+b,0);if(sum<=0)throw Error('Rating total must be positive');
  if(d.ringWidth<=0||d.gap<0||d.ringWidth+d.gap>=r||d.fontScale<=0||d.words.some(w=>w.weight<0))throw Error('Invalid word or ring extent');
  const innerRadius=r-d.ringWidth-d.gap,negativeWidth=2*innerRadius*clamp(d.negativeFraction),dividerX=cx-innerRadius+negativeWidth;let angle=90;
  const ratings=d.ratings.flatMap((value,index)=>{const start=angle;angle+=360*value/sum;return value>0?[{rating:index+1,start,end:angle,color:ratingColors[index]!,path:sector(cx,cy,r,r-d.ringWidth,start,angle)}]:[];});
  const words=d.words.map(w=>({text:w.text,x:cx+w.at[0]*r,y:cy+w.at[1]*r,fontSize:w.weight*r/10*d.fontScale}));
  return {mode:'divergence' as const,viewBox,innerRadius,negativeWidth,dividerX,ratings,words};
 }
 if(d.fontSize!==undefined&&(!Number.isFinite(d.fontSize)||d.fontSize<=0))throw Error('Positive finite label size required');
 const ids=new Set<string>();let depth=0;
 const check=(node:AspectNode,level:number)=>{if(ids.has(node.id))throw Error('Node IDs must be unique');ids.add(node.id);if(![node.value,node.sentiment].every(Number.isFinite)||node.value<=0)throw Error('Hierarchy values must be finite and positive');depth=Math.max(depth,level);node.children?.forEach(c=>check(c,level+1));};check(d.tree,0);
 if(d.bands.length<depth+2||d.bands.some((v,i)=>!Number.isFinite(v)||v<0||v>1||(i>0&&v<=d.bands[i-1]!)))throw Error('Increasing radial bands required');
 const nodes:{id:string;label:string;start:number;end:number;inner:number;outer:number;color:string;arc:string;fontSize:number;labelArc:string}[]=[];
 const visit=(n:AspectNode,level:number,start:number,end:number)=>{const inner=level===0?0:d.bands[level]!*r,outer=depth===0?r:d.bands[level+1]!*r;const labelRadius=level===0?outer*.62:(inner+outer)/2;let a=(start+end)/2;if(level===0)a=-90;let textStart=a-75,textEnd=a+75;if(level>0&&Math.sin(a*Math.PI/180)>0){textStart=a+75;textEnd=a-75;}
  const p=polar(cx,cy,labelRadius,textStart),q=polar(cx,cy,labelRadius,textEnd);const labelArc=`M ${p.x} ${p.y} A ${labelRadius} ${labelRadius} 0 0 ${textEnd>textStart?1:0} ${q.x} ${q.y}`;
  nodes.push({id:n.id,label:n.label,start,end,inner,outer,color:aspectColor(n.sentiment),arc:aspectArc(cx,cy,(inner+outer)/2,start,end),fontSize:d.fontSize??r*.07,labelArc});
  if(n.children?.length){const sum=n.children.reduce((s,c)=>s+c.value,0);let angle=start;for(const c of n.children){const endChild=angle+(end-start)*c.value/sum;visit(c,level+1,angle,endChild);angle=endChild;}}
 };visit(d.tree,0,-90,270);return {mode:'burst' as const,viewBox,nodes};
}
