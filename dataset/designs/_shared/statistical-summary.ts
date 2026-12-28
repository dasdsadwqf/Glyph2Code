export interface FiveNumbers {low:number;q1:number;median:number;q3:number;high:number}
interface Common {frame:[number,number];domain:[number,number];range:[number,number];reference?:[number,number,number,number];atlasSize?:[number,number];unit?:string}
export interface BoxSummary extends Common {kind:'box';orientation:'horizontal'|'vertical';center:number;width:number;capWidth:number;strokeWidth:number;fill:string;stroke:string;summary:FiveNumbers}
export interface ViolinSummary extends Omit<BoxSummary,'kind'> {kind:'violin';density:[number,number][];densityMax:number;halfWidth:number;summaryWidth:number;medianRadius:number}
export interface BulletSummary extends Common {kind:'bullet';center:number;height:number;measureHeight:number;targetHeight:number;targetWidth:number;measure:number;target:number;bands:number[];bandColors:string[];fill:string;targetColor:string}
export type StatisticalSummaryData=BoxSummary|ViolinSummary|BulletSummary;
const finite=(...a:number[])=>{if(a.some(v=>!Number.isFinite(v)))throw Error('Values must be finite');};
export function summaryGeometry(d:StatisticalSummaryData){
 finite(...d.domain,...d.range,...d.frame,d.center);if(d.domain[1]<=d.domain[0])throw Error('Invalid domain');
 const scale=(v:number)=>d.range[0]+(v-d.domain[0])/(d.domain[1]-d.domain[0])*(d.range[1]-d.range[0]);
 const rect=(a:number,b:number,y:number,h:number)=>({x:Math.min(a,b),y,width:Math.abs(b-a),height:h});
 if(d.kind==='bullet'){
  finite(d.measure,d.target,...d.bands,d.height,d.measureHeight,d.targetHeight,d.targetWidth);if(d.bands.length!==d.bandColors.length||d.bands.some((v,i)=>v<d.domain[0]||(i>0&&v<d.bands[i-1])))throw Error('Invalid bullet bands');
  return {kind:'bullet' as const,bands:d.bands.map((v,i)=>({...rect(scale(i?d.bands[i-1]:d.domain[0]),scale(v),d.center-d.height/2,d.height),fill:d.bandColors[i]})),measure:rect(scale(d.domain[0]),scale(d.measure),d.center-d.measureHeight/2,d.measureHeight),target:[scale(d.target),d.center-d.targetHeight/2,scale(d.target),d.center+d.targetHeight/2]};
 }
 const vals=[d.summary.low,d.summary.q1,d.summary.median,d.summary.q3,d.summary.high];finite(...vals,d.width,d.capWidth,d.strokeWidth);if(vals.some((v,i)=>i>0&&v<vals[i-1]))throw Error('Five-number summary must be ordered');
 const [lo,q1,med,q3,hi]=vals.map(scale),vertical=d.orientation==='vertical';
 const line=(a:number,b:number,c:number,e:number)=>vertical?[b,a,e,c]:[a,b,c,e];
 const box=vertical?{x:d.center-d.width/2,y:Math.min(q1,q3),width:d.width,height:Math.abs(q3-q1)}:rect(q1,q3,d.center-d.width/2,d.width);
 const summary={box,whisker:line(lo,d.center,hi,d.center),caps:[line(lo,d.center-d.capWidth/2,lo,d.center+d.capWidth/2),line(hi,d.center-d.capWidth/2,hi,d.center+d.capWidth/2)],median:line(med,d.center-d.width/2,med,d.center+d.width/2)};
 if(d.kind==='box')return {kind:'box' as const,...summary};
 finite(d.densityMax,d.halfWidth,d.summaryWidth,d.medianRadius);if(d.densityMax<=0||d.density.length<2||d.density.some(([v,p],i)=>!Number.isFinite(v)||!Number.isFinite(p)||p<0||(i>0&&v<=d.density[i-1][0])))throw Error('Invalid density');
 const point=([v,p]:[number,number],sign:number)=>{const offset=sign*p/d.densityMax*d.halfWidth;return vertical?[d.center+offset,scale(v)]:[scale(v),d.center+offset];};
 const pts=[...d.density.map(p=>point(p,1)),...d.density.slice().reverse().map(p=>point(p,-1))];
 const inner=vertical?{x:d.center-d.summaryWidth/2,y:Math.min(q1,q3),width:d.summaryWidth,height:Math.abs(q3-q1)}:rect(q1,q3,d.center-d.summaryWidth/2,d.summaryWidth);
 return {kind:'violin' as const,path:pts.map((p,i)=>(i?'L':'M')+p.join(',')).join('')+'Z',summary:{...summary,box:inner},medianPoint:vertical?[d.center,med]:[med,d.center]};
}
