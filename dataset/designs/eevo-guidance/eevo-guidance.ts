import{causalArrow}from'../_shared/compass-causal.ts';
export const eevoEmbeddings=['Node2Vec','RandNE','NetMF','BoostNE','Laplace']as const;
export const eevoColors=['#a8cee2','#cab3d5','#f99b9b','#fcbe75','#917655']as const;
export type EevoRecommendation='lower'|'raise'|'none'|'both'|'unknown';
export interface EevoGuidanceData{frame:[number,number];box:[number,number,number,number];embedding:number;recommendation:EevoRecommendation;arrowScale:number;reference?:[number,number,number,number];atlasSize?:[number,number];sourceEvidence?:any}
export interface EevoCounts{tp:number;fp:number;fn:number}
export interface EevoEvaluations{threshold:number;step:number;current:EevoCounts|null;lower:EevoCounts|null;raise:EevoCounts|null}
const finite=(...xs:number[])=>{if(xs.some(x=>typeof x!=='number'||!Number.isFinite(x)))throw Error('Values must be finite. Blanks are not zeros');};
function counts(c:EevoCounts|null){if(c===null)return null;if(!c||[c.tp,c.fp,c.fn].some(n=>!Number.isSafeInteger(n)||n<0))throw Error('TP/FP/FN must be nonnegative safe integers or explicit null for unknown');const tp=BigInt(c.tp),fp=BigInt(c.fp),fn=BigInt(c.fn),n=2n*tp,d=n+fp+fn;return{n,d,gt:tp+fn,score:d===0n?null:Number(n)/Number(d)};}
/** Explicit project extension: choose the largest positive F1 improvement. Exact rational comparison avoids arbitrary tie breaking. This is not a recovered author implementation. */
export function eevoFromEvaluations(input:EevoEvaluations){
 if(!input)throw Error('Provide assessments for the current option and both candidates');finite(input.threshold,input.step);const t=input.threshold,s=input.step;if(t<0||t>1||s<=0||s>1)throw Error('Threshold must be in 0–1 and step in 0–1 excluding zero');const lo=t-s,hi=t+s;if(lo===t||hi===t)throw Error('Step too small to yield distinct thresholds');const available={lower:lo>=0,raise:hi<=1};if(!available.lower&&input.lower!==null||!available.raise&&input.raise!==null)throw Error('Set out-of-threshold candidates explicitly to null. Movement in that direction is unavailable');
 const current=counts(input.current),lower=counts(input.lower),raise=counts(input.raise),known=[current,lower,raise].filter(x=>x!==null);if(known.some(x=>x!.gt!==known[0]!.gt))throw Error('All three evaluations require the same GT set and matching TP+FN');
 let recommendation:EevoRecommendation='unknown';const cmp=(a:NonNullable<typeof current>,b:NonNullable<typeof current>)=>{const diff=a.n*b.d-b.n*a.d;return diff>0n?1:diff<0n?-1:0;};
 if(current&&current.d>0n&&(!available.lower||lower&&lower.d>0n)&&(!available.raise||raise&&raise.d>0n)){
  const improvingLo=available.lower&&lower&&cmp(lower,current)>0,improvingHi=available.raise&&raise&&cmp(raise,current)>0;
  if(improvingLo&&improvingHi){const rank=cmp(lower!,raise!);recommendation=rank===0?'both':rank>0?'lower':'raise';}else recommendation=improvingLo?'lower':improvingHi?'raise':'none';
 }
 return{recommendation,scores:{current:current?.score??null,lower:lower?.score??null,raise:raise?.score??null},thresholds:{current:t,lower:available.lower?lo:null,raise:available.raise?hi:null},available};
}
export const eevoArrowStyle={length:.52,headLength:.16,headHalfHeight:.15,shaftHeight:.075,centerX:.495,centerY:.465,fill:'#ffffe6'}as const;
export function eevoGuidanceGeometry(d:EevoGuidanceData){
 if(!d||!Array.isArray(d.frame)||d.frame.length!==2||!Array.isArray(d.box)||d.box.length!==4)throw Error('Frame must be two-dimensional and cell bounds a four-tuple');finite(...d.frame,...d.box,d.embedding,d.arrowScale);if(d.frame.some(n=>n<=0)||d.box[2]<=0||d.box[3]<=0||!Number.isInteger(d.embedding)||d.embedding<0||d.embedding>=5||d.arrowScale<=0||d.arrowScale>1.5||!['lower','raise','none','both','unknown'].includes(d.recommendation))throw Error('Invalid cell size, algorithm ID, recommendation state or arrow scale');
 const[x,y,w,h]=d.box,cx=x+w*eevoArrowStyle.centerX,cy=y+h*eevoArrowStyle.centerY,length=w*eevoArrowStyle.length*d.arrowScale,head=w*eevoArrowStyle.headLength*d.arrowScale,half=h*eevoArrowStyle.headHalfHeight*d.arrowScale,thickness=h*eevoArrowStyle.shaftHeight*d.arrowScale;finite(x+w,y+h,cx,cy,length,head,half,thickness);if(Math.min(length,head,half,thickness)<=0)throw Error('Arrow dimensions below the representable range');
 const directions:('lower'|'raise')[]=d.recommendation==='both'?['lower','raise']:d.recommendation==='lower'||d.recommendation==='raise'?[d.recommendation]:[];
 const heads=directions.map(dir=>{const sign=dir==='raise'?1:-1,base:[number,number]=[cx+sign*(length/2-head),cy];return causalArrow({base,angle:dir==='raise'?0:180,strength:head,halfWidthRatio:half/head});});
 let shaft:{x:number;y:number;width:number;height:number}|null=null;if(directions.length){const left=cx-length/2+(directions.includes('lower')?head:0),right=cx+length/2-(directions.includes('raise')?head:0);shaft={x:left,y:cy-thickness/2,width:right-left,height:thickness};}
 const arrowPath=(shaft?`M${shaft.x},${shaft.y}h${shaft.width}v${shaft.height}h${-shaft.width}Z`:'')+heads.map(p=>p.map((v,i)=>`${i?'L':'M'}${v.join(',')}`).join('')+'Z').join('');
 return{arrowPath,viewBox:`0 0 ${d.frame.join(' ')}`,background:eevoColors[d.embedding]!,embeddingName:eevoEmbeddings[d.embedding]!,heads,directions,shaft,center:[cx,cy]as[number,number],unknown:d.recommendation==='unknown'};
}
