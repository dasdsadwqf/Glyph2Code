export const rankFlowPalette=['#7c0000','#ffffff','#b3d6d3','#c0e9b6','#ffa29b','#c278b6','#ffd4b6','#007c00']as const;
interface RankRect{x:number;y:number;width:number;height:number;fill:string}
export interface RankBin{value:number;share:number}
interface Reference{frame:[number,number];reference?:[number,number,number,number];atlasSize?:[number,number];sourceEvidence?:any}
export interface RankChangesData extends Reference{mode:'changes';center:[number,number];bins:RankBin[];unchangedShare:number;cellWidth:number;heightScale:number;layout:'sorted'|'packed';barFillRatio:number;stripePitch?:number;zeroCap?:'butt'|'square';zeroThickness:number;baselineGap:number;profile:'diagram'|'pattern'|'scene'}
export interface RankFlowData extends Reference{mode:'flow';box:[number,number,number,number];segments:{category:number;weight:number;layer?:number|null}[];beta:number;currentLayer:number;scaling:'displayed'|'paper';strokeWidth:number}
export type RankExplorerData=RankChangesData|RankFlowData;
const finite=(...a:number[])=>{if(a.some(v=>typeof v!=='number'||!Number.isFinite(v)))throw Error('数值必须有限，空白不能当零');};
/** Eq6 is applied to other layers. Current-layer multiplier1 follows the surrounding prose (beta0 keeps only that layer); the printed beta<1 expression would give0 there. This is an explicit text-consistent convention, not a claimed exact author implementation. */
export function rankFlowMultiplier(distance:number,beta:number){finite(distance,beta);if(distance<0||beta<0)throw Error('层距离和beta须非负');if(distance===0)return 1;if(beta>=1){const x=1+distance*(beta-1);finite(x);return x;}if(beta===0)return 0;const x=distance*distance;finite(x);return 1/Math.hypot(1,Math.sqrt(1-beta*beta)/(x*beta));}
export function rankChangesFromRanks(previous:{id:string;rank:number}[],current:{id:string;rank:number}[]){
 const index=(a:typeof previous)=>{if(!Array.isArray(a))throw Error('排名必须是数组');const m=new Map<string,number>();for(const x of a){if(!x||typeof x.id!=='string'||!x.id.trim()||m.has(x.id)||!Number.isSafeInteger(x.rank)||x.rank<1)throw Error('每组ID须非空唯一，排名须为正整数');m.set(x.id,x.rank);}return m;};
 const p=index(previous),c=index(current),counts=new Map<number,number>();let zeros=0,shared=0;for(const[id,rank]of c){const before=p.get(id);if(before===undefined)continue;shared++;const delta=before-rank;if(delta===0)zeros++;else counts.set(delta,(counts.get(delta)??0)+1);}
 return{bins:[...counts].sort((a,b)=>a[0]-b[0]).map(([value,n])=>({value,share:n/c.size})),unchangedShare:c.size?zeros/c.size:0,sharedFraction:c.size?shared/c.size:0,entering:[...c.keys()].filter(id=>!p.has(id)),leaving:[...p.keys()].filter(id=>!c.has(id))};
}
export function rankExplorerGeometry(d:RankExplorerData){
 if(!d||!Array.isArray(d.frame)||d.frame.length!==2)throw Error('画框须二维');finite(...d.frame);if(d.frame.some(v=>v<=0))throw Error('画框须为正');
 const bars:{x:number;y:number;width:number;height:number;value:number;fill:string}[]=[],segments:{x:number;y:number;width:number;height:number;fill:string;category:number}[]=[];let zero:RankRect|null=null,baseline:RankRect|null=null,outline:{x:number;y:number;width:number;height:number}|null=null,sharedFraction=0;
 if(d.mode==='flow'){
  if(!Array.isArray(d.box)||d.box.length!==4||!Array.isArray(d.segments)||!['displayed','paper'].includes(d.scaling))throw Error('颜色条输入无效');finite(...d.box,d.beta,d.currentLayer,d.strokeWidth);if(d.box[2]<=0||d.box[3]<=0||d.beta<0||!Number.isSafeInteger(d.currentLayer)||d.strokeWidth<0)throw Error('颜色条尺度无效');
  const weights=d.segments.map(s=>{finite(s.category,s.weight);if(!Number.isInteger(s.category)||s.category<0||s.category>=rankFlowPalette.length||s.weight<0)throw Error('分类或权重无效');if(d.scaling==='paper'){if(typeof s.layer!=='number'||!Number.isSafeInteger(s.layer))throw Error('论文缩放需要每段的真实层号，特殊颜色不能直接当层距离');return s.weight*rankFlowMultiplier(Math.abs(s.layer-d.currentLayer),d.beta);}return s.weight;});const sum=weights.reduce((a,b)=>a+b,0);finite(sum);let y=d.box[1];if(sum>0){outline={x:d.box[0],y,width:d.box[2],height:d.box[3]};weights.forEach((w,i)=>{if(w===0)return;const height=d.box[3]*(w/sum);segments.push({x:d.box[0],y,width:d.box[2],height,fill:rankFlowPalette[d.segments[i]!.category]!,category:d.segments[i]!.category});y+=height;});}
 }else if(d.mode==='changes'){
  if(!Array.isArray(d.center)||d.center.length!==2||!Array.isArray(d.bins)||!['sorted','packed'].includes(d.layout)||!['diagram','pattern','scene'].includes(d.profile))throw Error('变化分布输入无效');finite(...d.center,d.unchangedShare,d.cellWidth,d.heightScale,d.barFillRatio,d.zeroThickness,d.baselineGap);if(d.unchangedShare<0||d.cellWidth<=0||d.heightScale<=0||d.barFillRatio<=0||d.barFillRatio>1||d.zeroThickness<0||d.baselineGap<0)throw Error('变化份额或尺度无效');
  finite(d.stripePitch??0);if((d.stripePitch??0)<0||d.zeroCap!==undefined&&!['butt','square'].includes(d.zeroCap))throw Error('条纹周期或零值端点无效');for(const b of d.bins){finite(b.value,b.share);if(b.value===0||b.share<0)throw Error('零变化须用unchangedShare，份额须非负');}sharedFraction=d.unchangedShare+d.bins.reduce((s,b)=>s+b.share,0);finite(sharedFraction);if(sharedFraction>1+1e-9)throw Error('共同项份额不能超过当前总体');sharedFraction=Math.min(1,sharedFraction);
  const[cx,cy]=d.center,fill=d.profile==='scene'?'#5e3e59':d.profile==='pattern'?'#799779':'#79997a',orange=d.profile==='scene'?'#b14b20':d.profile==='pattern'?'#b24312':'#bc603d';
  const push=(b:RankBin,x:number,width:number)=>{const height=Math.abs(b.value)*d.heightScale;finite(x,width,height);if(width<=0)return;const ratio=(d.stripePitch??0)>0?1:d.barFillRatio,inset=width*(1-ratio)/2;bars.push({x:x+inset,y:b.value<0?cy+d.baselineGap/2:cy-d.baselineGap/2-height,width:width*ratio,height,value:b.value,fill});};
  if(d.layout==='sorted'){
   let x=cx-d.cellWidth*sharedFraction/2;for(const b of d.bins.filter(b=>b.value<0).sort((a,b)=>a.value-b.value)){const w=b.share*d.cellWidth;push(b,x,w);x+=w;}if(d.unchangedShare>0)zero={x,y:cy-d.zeroThickness/2,width:d.unchangedShare*d.cellWidth,height:d.zeroThickness,fill:orange};x+=d.unchangedShare*d.cellWidth;for(const b of d.bins.filter(b=>b.value>0).sort((a,b)=>a.value-b.value)){const w=b.share*d.cellWidth;push(b,x,w);x+=w;}if(sharedFraction>0)baseline={x:cx-d.cellWidth*sharedFraction/2,y:cy-d.zeroThickness/2,width:d.cellWidth*sharedFraction,height:d.zeroThickness,fill};
  }else{
   for(const sign of[-1,1]){let offset=0;for(const b of d.bins.filter(b=>Math.sign(b.value)===sign&&b.share>0).sort((a,b)=>Math.abs(b.value)-Math.abs(a.value))){const half=b.share*d.cellWidth/2;push(b,cx-offset-half,half);push(b,cx+offset,half);offset+=half;}}
   if(d.unchangedShare>0){const cap=d.zeroCap==='square'?d.zeroThickness:0;zero={x:cx-(d.unchangedShare*d.cellWidth+cap)/2,y:cy-d.zeroThickness/2,width:d.unchangedShare*d.cellWidth+cap,height:d.zeroThickness,fill:orange};}
  }
 }else throw Error('未知RankExplorer模式');
 return{viewBox:`0 0 ${d.frame.join(' ')}`,bars,segments,zero,baseline,outline,sharedFraction};
}
