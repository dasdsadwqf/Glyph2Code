import oceanPalette from './ocean-forecast-palette.json' with {type:'json'};
export type DensitySample=[number,number];
export interface OvisSide {label:string;density:DensitySample[];risk?:number;offset:number;spread:number;halfWidth:number;mean?:number;showMean?:boolean}
export interface OvisData {frame:[number,number];center:number;domain:[number,number];range:[number,number];left:OvisSide;right:OvisSide;strokeWidth:number;meanStrokeWidth?:number;meanColor?:string;riskThreshold?:number;thresholdReference?:number;colorMap?:'rdylgn'|'ocean-forecast'|'ocean-forecast-teaser';referenceFile?:string;reference?:[number,number,number,number];atlasSize?:[number,number]}
const finite=(...values:unknown[])=>{if(values.some(v=>typeof v!=='number'||!Number.isFinite(v)))throw Error('Finite numeric values required');};
/** Exact moments of the piecewise-linear PDF, not moments of sample locations. */
export function densityStats(samples:readonly DensitySample[]){
 if(samples.length<2)throw Error('At least two PDF samples required');let area=0,m1=0,m2=0;
 for(let i=0;i<samples.length;i++){const [x,w]=samples[i]!;finite(x,w);if(w<0)throw Error('Nonnegative PDF weights required');if(i===0)continue;const[a,u]=samples[i-1]!,h=x-a;if(h<=0)throw Error('PDF values must be strictly ordered');const z=(u+w)/2,t=u/6+w/3;area+=h*z;m1+=h*(a*z+h*t);m2+=h*(a*a*z+2*a*h*t+h*h*(u/12+w/4));}
 if(area<=0)throw Error('PDF must have positive integral');const mean=m1/area;return {area,mean,variance:Math.max(0,m2/area-mean*mean)};
}
/** Probability above a cut inside a piecewise-linear PDF, normalized by its actual integral. */
export function densityTail(samples:readonly DensitySample[],threshold:number){
 finite(threshold);const {area}=densityStats(samples);let tail=0;
 for(let i=1;i<samples.length;i++){const[a,u]=samples[i-1]!,[b,v]=samples[i]!;if(threshold>=b)continue;const cut=Math.max(a,threshold),w=u+(v-u)*(cut-a)/(b-a);tail+=(b-cut)*(w+v)/2;}
 return Math.max(0,Math.min(1,tail/area));
}
// ColorBrewer RdYlGn reversed: safe green -> uncertain yellow -> high-risk red.
const ramp=[[0,104,55],[26,152,80],[102,189,99],[166,217,106],[217,239,139],[255,255,191],[254,224,139],[253,174,97],[244,109,67],[215,48,39],[165,0,38]];
export function riskColor(risk:number,colorMap:'rdylgn'|'ocean-forecast'|'ocean-forecast-teaser'='rdylgn'):number[]{finite(risk);if(risk<0||risk>1)throw Error('Risk probability must be in [0,1]');if(!['rdylgn','ocean-forecast','ocean-forecast-teaser'].includes(colorMap))throw Error('Unknown risk color map');const colors=colorMap==='ocean-forecast'?oceanPalette.figure5:colorMap==='ocean-forecast-teaser'?oceanPalette.figure1:ramp,n=colors.length-1,x=risk*n,i=Math.min(n-1,Math.floor(x)),t=x-i;return colors[i]!.map((v,j)=>Math.round(v*(1-t)+colors[i+1]![j]!*t));}
export function ovisGeometry(d:OvisData){
 const meanStrokeWidth=d.meanStrokeWidth??Math.max(1.1,d.strokeWidth);finite(meanStrokeWidth);if(meanStrokeWidth<0)throw Error('Invalid mean stroke');
 finite(...d.frame,d.center,...d.domain,...d.range,d.strokeWidth);if(d.frame.some(v=>v<=0)||d.domain[1]<=d.domain[0]||d.range[0]===d.range[1]||d.strokeWidth<0)throw Error('Invalid frame, domain, range or stroke');
 const y=(v:number)=>d.range[0]+(v-d.domain[0])/(d.domain[1]-d.domain[0])*(d.range[1]-d.range[0]);
 if(d.riskThreshold!==undefined)finite(d.riskThreshold);
 const all:number[][]=[];const sides=[d.left,d.right].map((side,index)=>{
  finite(side.offset,side.spread,side.halfWidth);if(side.spread<=0||side.halfWidth<=0)throw Error('Positive spread and width required');const stats=densityStats(side.density),peak=Math.max(...side.density.map(s=>s[1]));
  const risk=d.riskThreshold!==undefined?densityTail(side.density,stats.mean+(d.riskThreshold-side.offset-stats.mean)/side.spread):side.risk!;
  if(side.mean!==undefined)finite(side.mean);const transform=(v:number)=>stats.mean+(v-stats.mean)*side.spread+side.offset,sign=index===0?-1:1;
  const points=side.density.map(([v,p])=>[d.center+sign*side.halfWidth*p/peak,y(transform(v))]);const first=points[0]!,last=points[points.length-1]!;
  const polygon=[[d.center,first[1]!],...points,[d.center,last[1]!]];all.push(...polygon);const mean=side.mean??stats.mean;let mw=0;
  for(let i=1;i<side.density.length;i++){const[a,u]=side.density[i-1]!,[b,v]=side.density[i]!;if(mean>=a&&mean<=b){mw=(u+(v-u)*(mean-a)/(b-a))/peak*side.halfWidth;break;}}
  return {path:polygon.map((p,i)=>(i?'L':'M')+p.join(',')).join('')+'Z',fill:'rgb('+riskColor(risk,d.colorMap).join(',')+')',risk,meanY:y(transform(mean)),meanX:d.center+sign*mw,showMean:side.showMean??false};
 });
 const pad=d.strokeWidth/2,x=Math.min(0,Math.floor(Math.min(...all.map(p=>p[0]!))-pad)),top=Math.min(0,Math.floor(Math.min(...all.map(p=>p[1]!))-pad)),right=Math.max(d.frame[0],Math.ceil(Math.max(...all.map(p=>p[0]!))+pad)),bottom=Math.max(d.frame[1],Math.ceil(Math.max(...all.map(p=>p[1]!))+pad));
 return {sides,meanStrokeWidth,viewBox:[x,top,right-x,bottom-top] as [number,number,number,number]};
}
