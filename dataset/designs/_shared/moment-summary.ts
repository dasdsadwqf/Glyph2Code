import detailPalette from './moment-summary-palette.json' with {type:'json'};
import type {FiveNumbers} from './statistical-summary';
export interface Moments extends Omit<FiveNumbers,'low'|'q1'|'q3'|'high'>{low:number|null;q1:number|null;q3:number|null;high:number|null;mean:number;sigma:number|null;skew:number|null;kurtosis:number|null;tailing:number|null}
export interface DensityBin{low:number;high:number;density:number}
export interface MomentSummaryData{
 frame:[number,number];center:number;domain:[number,number];range:[number,number];halfWidth:number;densityMax:number;bins:DensityBin[];statistics:Moments;
 show:Record<'histogram'|'axis'|'box'|'mean'|'median'|'sigma'|'skew'|'kurtosis'|'tailing',boolean>;
 markSize:number;strokeWidth:number;meanStrokeWidth:number;meanXOffset:number;momentUnit:number;maxMomentWidth:number;maxMomentHeight:number;skewGain:number;tailGain:number;tailSharpness:number;kurtGain:number;kurtOffset:number;colorMode:'overview'|'detail';cropToFrame:boolean;
 boxWidthRatio?:number;meanSizeRatio?:number;histogramCenter?:number;histogramStroke?:number;colorDensityMax?:number;reference?:[number,number,number,number];atlasSize?:[number,number];sourceEvidence?:any;
}
const finite=(...v:number[])=>{if(v.some(x=>typeof x!=='number'||!Number.isFinite(x)))throw Error('Data must be finite numbers');};
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
/** Population moments, Type7 sample quantiles and an equal-width normalized histogram. */
export function summaryFromSamples(values:number[],binCount=20):{statistics:Moments;bins:DensityBin[];domain:[number,number];densityMax:number}{
 if(!Array.isArray(values)||!values.length)throw Error('Provide at least one sample');for(const v of values)finite(v);if(!Number.isInteger(binCount)||binCount<1||binCount>10000)throw Error('Bin count must be between 1 and 10000');
 const a=[...values].sort((a,b)=>a-b),n=a.length,lo=a[0]!,hi=a[n-1]!;
 // Compensated mean relative to the first sample avoids cancellation under translation.
 let sum=0,c=0;for(const v of a){const y=(v-lo)-c,t=sum+y;c=(t-sum)-y;sum=t;}const mean=lo+sum/n;if(!Number.isFinite(mean)||!Number.isFinite(hi-lo))throw Error('Sample range exceeds numeric precision');
 const dev=a.map(x=>x-mean),scale=dev.reduce((m,v)=>Math.max(m,Math.abs(v)),0);let sigma=0,skew:number|null=null,kurtosis:number|null=null,tailing:number|null=null;
 if(scale>0){sigma=scale*Math.sqrt(dev.reduce((s,x)=>s+(x/scale)**2,0)/n);const z=dev.map(x=>x/sigma);skew=z.reduce((s,x)=>s+x**3,0)/n;kurtosis=z.reduce((s,x)=>s+x**4,0)/n-3;tailing=z.reduce((s,x)=>s+x**5,0)/n;}
 const q=(t:number)=>{const i=(n-1)*t,j=Math.floor(i);return a[j]!+(a[Math.min(n-1,j+1)]!-a[j]!)*(i-j);};
 const domain:[number,number]=lo===hi?[lo-1,hi+1]:[lo,hi],w=(domain[1]-domain[0])/binCount,counts=Array(binCount).fill(0)as number[];if(!Number.isFinite(w)||w<=0)throw Error('Bin width exceeds numeric precision');
 for(const x of a)counts[Math.min(binCount-1,Math.floor((x-domain[0])/w))]!++;
 const bins=counts.map((count,i)=>({low:domain[0]+i*w,high:domain[0]+(i+1)*w,density:count/(n*w)}));
 return{statistics:{low:lo,q1:q(.25),median:q(.5),q3:q(.75),high:hi,mean,sigma,skew,kurtosis,tailing},bins,domain,densityMax:Math.max(...bins.map(b=>b.density))};
}
/** Shared redundant density palette. The two modes are display calibrations, not recovered author normalization. */
export function momentDensityColor(t:number,mode:'overview'|'detail'){
 t=clamp(t,0,1);if(mode==='detail'){const hi=detailPalette.findIndex(s=>s[0]!>=t),a=detailPalette[hi<0?detailPalette.length-1:Math.max(0,hi-1)]!,b=detailPalette[hi<0?detailPalette.length-1:hi]!,f=b[0]===a[0]?0:(t-a[0]!)/(b[0]!-a[0]!);return`rgb(${[1,2,3].map(k=>Math.round(255*(a[k]!+(b[k]!-a[k]!)*f))).join(',')})`;}const q=Math.sqrt(t),rgb=[.90-.15*q,1-.08*q,.98-.20*q];return`rgb(${rgb.map(v=>Math.round(255*v)).join(',')})`;
}
export function momentSummaryGeometry(d:MomentSummaryData){
 const s=d.statistics;finite(...d.frame,d.center,...d.domain,...d.range,d.halfWidth,d.densityMax,d.markSize,d.strokeWidth,d.meanStrokeWidth,d.meanXOffset,d.momentUnit,d.maxMomentWidth,d.maxMomentHeight,d.skewGain,d.tailGain,d.tailSharpness,d.kurtGain,d.kurtOffset,s.mean,s.median);
 if(d.frame.some(v=>v<=0)||d.domain[1]<=d.domain[0]||d.range[0]===d.range[1]||d.halfWidth<0||d.densityMax<=0||d.markSize<=0||d.strokeWidth<0||d.meanStrokeWidth<0||d.momentUnit<0||d.maxMomentWidth<0||d.maxMomentHeight<0||d.skewGain<0||d.tailGain<0||d.tailSharpness<0||d.kurtGain<0||d.kurtOffset<0)throw Error('Invalid scale or style range');
 for(const v of[s.low,s.q1,s.q3,s.high,s.sigma,s.skew,s.kurtosis,s.tailing])if(v!==null)finite(v);
 if(d.show.kurtosis&&s.kurtosis!==null&&s.kurtosis!==0&&s.sigma===null)throw Error('Nonzero kurtosis requires a standard deviation to locate the mark');if(s.sigma!==null&&s.sigma<0)throw Error('Standard deviation cannot be negative');const qs=[s.low,s.q1,s.median,s.q3,s.high].filter((v):v is number=>v!==null);if(qs.some((v,i)=>i>0&&v<qs[i-1]!))throw Error('Five-number summary must be in increasing order');
 if(!['overview','detail'].includes(d.colorMode))throw Error('Unknown color mode');
 const y=(v:number)=>d.range[0]+(v-d.domain[0])/(d.domain[1]-d.domain[0])*(d.range[1]-d.range[0]),meanY=y(s.mean),medianY=y(s.median),a=Math.min(...d.range),b=Math.max(...d.range),x=d.center,m=d.markSize;
 const histX=d.histogramCenter??x;finite(histX,d.histogramStroke??0,d.colorDensityMax??d.densityMax,d.boxWidthRatio??.75,d.meanSizeRatio??1);if((d.boxWidthRatio??.75)<=0||(d.meanSizeRatio??1)<=0)throw Error('Mark scale must be positive');if((d.colorDensityMax??d.densityMax)<=0||(d.histogramStroke??0)<0)throw Error('Invalid density color scale');
 const histogram=d.bins.map((r,i)=>{finite(r.low,r.high,r.density);if(r.high<=r.low||r.density<0||(i>0&&r.low<d.bins[i-1]!.high-1e-9))throw Error('Density bins must be nonnegative and nonoverlapping');const w=Math.min(1,r.density/d.densityMax)*d.halfWidth;return{x:histX-w,y:Math.min(y(r.low),y(r.high)),width:2*w,height:Math.abs(y(r.high)-y(r.low)),fill:momentDensityColor(r.density/(d.colorDensityMax??d.densityMax),d.colorMode)};});
 const line=(x1:number,y1:number,x2:number,y2:number)=>`M${x1},${y1}L${x2},${y2}`;
 const bracket=(v:number,cap:number,ratio=1,oneSided=0)=>line(x-2*m*ratio,v,x-m*ratio,v)+line(x+m*ratio,v,x+2*m*ratio,v)+line(x-2*m*ratio,v+(oneSided<0?0:-cap),x-2*m*ratio,v+(oneSided>0?0:cap))+line(x+2*m*ratio,v+(oneSided<0?0:-cap),x+2*m*ratio,v+(oneSided>0?0:cap));
 const axis=s.low!==null&&s.high!==null?line(x,y(s.low),x,y(s.high)):'';
 const box=[s.q1,s.q3].filter((v):v is number=>v!==null).map(v=>bracket(y(v),m*.5,d.boxWidthRatio??.75,Math.sign(y(v)-medianY)));
 const mm=m*(d.meanSizeRatio??1),mean=line(x+d.meanXOffset-mm,meanY,x+d.meanXOffset+mm,meanY)+line(x+d.meanXOffset,meanY-mm,x+d.meanXOffset,meanY+mm),median=bracket(medianY,m);
 const sigmaMarks=s.sigma===null||s.sigma===0?[]:[-2,-1,1,2].map(k=>{const yy=y(s.mean+k*s.sigma!),bend=k<0?-1:1;return{y:yy,k,path:`M${x-m},${yy}Q${x},${yy+bend*m*.5} ${x+m},${yy}`};});
 const triangle=(value:number|null,kind:'skew'|'tailing')=>{if(value===null||Math.abs(value)<1e-12)return null;const anchorY=clamp(y(s.mean+(kind==='skew'?-value:value)*d.momentUnit),a,b),sign=-Math.sign(value)*Math.sign(d.range[0]-d.range[1]);const gain=kind==='skew'?d.skewGain:d.tailGain,width=Math.min(d.maxMomentWidth,Math.abs(value)*m*gain),height=Math.min(d.maxMomentHeight,width*(kind==='tailing'?1+d.tailSharpness*Math.abs(value):.6));const tipY=clamp(anchorY+sign*height*.5,a,b),baseY=clamp(anchorY-sign*height*.5,a,b);return{anchorY,tipY,baseY,width,path:`M${x-width/2},${baseY}L${x+width/2},${baseY}L${x},${tipY}Z`};};
 const kurtosis=s.kurtosis===null||Math.abs(s.kurtosis)<1e-12||s.sigma===null?[]:[-1,1].map(sign=>{const yy=y(s.mean+sign*s.sigma!*d.kurtOffset),w=Math.min(d.maxMomentWidth,Math.abs(s.kurtosis!)*m*d.kurtGain),h=Math.min(d.maxMomentHeight,w*(s.kurtosis!<0?.5:.7)),dir=sign*Math.sign(d.range[0]-d.range[1]);const path=s.kurtosis!<0?`M${x-w/2},${yy}Q${x},${yy-dir*h*.22} ${x+w/2},${yy}Q${x},${yy+dir*h*.1} ${x-w/2},${yy}Z`:`M${x-w/2},${yy}L${x},${yy+dir*h}L${x+w/2},${yy}`+line(x-w/2,yy,x-w/2+w*.3,yy)+line(x+w/2-w*.3,yy,x+w/2,yy);return{y:yy,path,filled:s.kurtosis!<0};});
 return{viewBox:`0 0 ${d.frame.join(' ')}`,meanY,medianY,histogram,axis,box,mean,median,sigmaMarks,skew:triangle(s.skew,'skew'),tailing:triangle(s.tailing,'tailing'),kurtosis};
}
