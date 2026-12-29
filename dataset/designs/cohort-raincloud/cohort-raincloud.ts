import{area,curveMonotoneX}from'd3-shape';
import rugHue from './cohort-raincloud-rug-hue.json' with { type: 'json' };
export interface CohortKernel{start:number;end:number;leftPower:number;rightPower:number;height:number}
export interface CohortDisplay{kernels:CohortKernel[];rug:number[];densitySamples?:number[]}
export interface CohortRaincloudRecord{unitId:string;cohorts:[{id:string;samples:number[]|null},{id:string;samples:number[]|null}]}
export interface CohortRaincloudOptions{domain:[number,number];bandwidth:number;densityMax:number}
interface PublicationAxis {
  x0: number;
  x1: number;
  baselineY: number;
}
interface PublicationRect {
  x: number;
  y: number;
  width: number;
  height: number;
}
interface CohortPublication {
  blueFrameSampling?: true;
  height: number;
  axes: [PublicationAxis, PublicationAxis];
  overlap: PublicationAxis & { densitySamples: number[] };
  rug: (PublicationRect & { cohort: 0 | 1 })[];
  frame: PublicationRect & { strokeWidth: number };
}
export interface CohortRaincloudData{inputKind:'display-proxy'|'record';frame:[number,number];plot:[number,number,number,number];densityGap?:number;rugHeight:number;strokeWidth:number;rugWidth:number;colors:[string,string];overlapColor:string;borderColor:string;background:string;unitId:string;distributions:[CohortDisplay,CohortDisplay];record:CohortRaincloudRecord|null;options:CohortRaincloudOptions|null;reference?:number[];atlasSize?:number[];sourceEvidence?:any;publication?:CohortPublication}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const rgb=(v:unknown):v is string=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v);
const pair=(v:unknown):v is[number,number]=>Array.isArray(v)&&v.length===2&&v.every(finite);
const text=(v:unknown):v is string=>typeof v==='string'&&!!v.trim();
const isPublicationSamples = (samples: unknown): samples is number[] =>
  Array.isArray(samples) && samples.length === 257 && Array.from(samples).every(v => finite(v) && v >= 0 && v <= 1);

function publicationHueCells(rug: CohortPublication['rug'], data: CohortRaincloudData) {
  const {colors, frame: viewport, background} = data;
  // The sampled print table includes the paper's white backdrop. Other appearances use live SVG blending.
  if (background.toLowerCase() !== '#ffffff' || viewport[0]*viewport[1] > 1024**2
      || colors[0].toLowerCase() !== '#44a8de' || colors[1].toLowerCase() !== '#f04e25') return [];
  const [blue,orange] = [0,1].map(cohort => rug.filter(sample => sample.cohort === cohort));
  function coverage(a: number, b: number, pixel: number, divisions: number) {
    const start = Math.floor(a*divisions), end = Math.floor(b*divisions);
    return Math.max(0, Math.min(end,(pixel+1)*divisions)-Math.max(start,pixel*divisions))/divisions;
  }
  function samples(rects: PublicationRect[], x: number, y: number) {
    const transparency = rects.reduce((remaining, rect) => remaining*(1-
      coverage(rect.x,rect.x+rect.width,x,17)*coverage(rect.y,rect.y+rect.height,y,15)),1);
    return Math.round((1-transparency)*17);
  }
  const cells: {x:number;y:number;height:number;fill:string}[] = [];
  const columns = new Set<number>();
  for (const rect of blue) {
    const end = Math.min(Math.ceil(viewport[0]), Math.ceil(rect.x+rect.width));
    for (let x=Math.max(0,Math.floor(rect.x)); x<end; x++) columns.add(x);
  }
  const first = Math.max(0,Math.floor(Math.min(...rug.map(rect => rect.y))));
  const last = Math.min(Math.ceil(viewport[1]),Math.ceil(Math.max(...rug.map(rect => rect.y+rect.height))));
  for (const x of columns) {
    let tail: typeof cells[number] | undefined;
    for (let y=first; y<last; y++) {
      const b=samples(blue,x,y), o=samples(orange,x,y);
      if (!b || !o) { tail=undefined; continue; }
      const fill='#'+rugHue.outputRgb[o][b].map(channel=>channel.toString(16).padStart(2,'0')).join('');
      if (tail?.fill === fill) tail.height++;
      else { tail={x,y,height:1,fill};cells.push(tail); }
    }
  }
  return cells;
}

function publicationGeometry(publication: CohortPublication, values: number[][], data: CohortRaincloudData) {
  const { axes, overlap, rug, frame, height } = publication;
  function curve(axis: PublicationAxis, samples: number[] | undefined) {
    if (!axis || ![axis.x0, axis.x1, axis.baselineY].every(finite) || axis.x1 <= axis.x0 ||
        !isPublicationSamples(samples)) {
      throw Error('Published distribution needs an increasing x domain, baseline and complete equally spaced heights.');
    }
    return area<number>().x((_, i) => axis.x0 + (axis.x1-axis.x0)*i/256)
      .y0(axis.baselineY).y1(sample => axis.baselineY-sample*height)
      .curve(curveMonotoneX)(samples) ?? '';
  }
  function rectangle(rect: PublicationRect) {
    return rect && [rect.x, rect.y, rect.width, rect.height].every(finite) && rect.width > 0 && rect.height > 0;
  }
  if (!finite(height) || height <= 0 || !Array.isArray(axes) || axes.length !== 2 || !Array.isArray(rug) ||
      !Array.from(rug).every(rect => rectangle(rect) && [0, 1].includes(rect.cohort)) ||
      !rectangle(frame) || !finite(frame.strokeWidth) || frame.strokeWidth <= 0) {
    throw Error('Published ticks and borders require valid independent geometry.');
  }
  const profiles = axes.map((axis, index) => ({path: curve(axis, values[index])}));
  const overlapPath = curve(overlap, overlap?.densitySamples);
  return {profiles, overlap: overlapPath, rug, frame, hueCells: publicationHueCells(rug,data)};
}

export function cohortRaincloudFromRecord(base:CohortRaincloudData,record:CohortRaincloudRecord,options:CohortRaincloudOptions):CohortRaincloudData{const d={...base,inputKind:'record'as const,record:structuredClone(record),options:structuredClone(options)};cohortRaincloudGeometry(d);return d;}
export function cohortRaincloudGeometry(d:CohortRaincloudData){
 if(!d||!['display-proxy','record'].includes(d.inputKind)||!pair(d.frame)||d.frame.some(v=>v<=0)||!Array.isArray(d.plot)||d.plot.length!==4||!d.plot.every(finite)||d.plot[2]<=0||d.plot[3]<=0||![d.rugHeight,d.strokeWidth,d.rugWidth].every(v=>finite(v)&&v>0)||!Array.isArray(d.colors)||d.colors.length!==2||!d.colors.every(rgb)||![d.overlapColor,d.borderColor,d.background].every(rgb))throw Error('Invalid raincloud plot canvas, distribution region, stroke width or explicit RGB colors');
 if(!finite(d.densityGap??0))throw Error('Distribution-to-tick gap must be finite. Slight explicit overlap is allowed');
 const[left,top,width,height]=d.plot,densityBase=top+height,baseline=densityBase+(d.densityGap??0),x=(t:number)=>left+width*t;let unitId=d.unitId;
 let source:{id:string;count:number|null;status:string;values:number[];rug:number[]}[]=[];
 if(d.inputKind==='record'){
  const r=d.record,o=d.options;
  if(!r||!text(r.unitId)||!Array.isArray(r.cohorts)||r.cohorts.length!==2||r.cohorts.some(c=>!c||!text(c.id))||r.cohorts[0].id===r.cohorts[1].id||!o||!pair(o.domain)||o.domain[1]<=o.domain[0]||!finite(o.bandwidth)||o.bandwidth<=0||!finite(o.densityMax)||o.densityMax<=0)throw Error('Provide two distinct cohort IDs, data domain, positive bandwidth and shared density limit');
  const range=o.domain[1]-o.domain[0];if(!Number.isFinite(range))throw Error('Common domain exceeds numeric precision');unitId=r.unitId;
  source=r.cohorts.map(c=>{
   if(c.samples===null)return{id:c.id,count:null,status:'unknown',values:[],rug:[]};
   if(!Array.isArray(c.samples)||!c.samples.every(v=>finite(v)&&v>=o.domain[0]&&v<=o.domain[1]))throw Error('Samples must be finite and in range. Use null for unknown and [] for a known absence of samples');
   if(!c.samples.length)return{id:c.id,count:0,status:'empty',values:[],rug:[]};
   const samples=[...c.samples].sort((a,b)=>a-b),values=Array.from({length:257},(_,i)=>{const at=o.domain[0]+range*i/256;return samples.reduce((sum,v)=>sum+Math.exp(-.5*((at-v)/o.bandwidth)**2),0)/(samples.length*o.bandwidth*Math.sqrt(2*Math.PI));});
   if(values.some(v=>!finite(v)||v/o.densityMax>1+1e-10))throw Error('Density exceeds shared maximum. Increase densityMax. No clipping or rescaling');
   return{id:c.id,count:samples.length,status:'observed',values,rug:samples.map(v=>(v-o.domain[0])/range)};
  });
 }else{
  if(!text(d.unitId)||!Array.isArray(d.distributions)||d.distributions.length!==2)throw Error('Provide two independent display distributions');
  source=d.distributions.map((c,j)=>{
   if(!c||!Array.isArray(c.kernels)||!Array.isArray(c.rug)||!c.rug.every(v=>finite(v)&&v>=0&&v<=1))throw Error('Ticks require an array of positions in 0–1');
   if(c.densitySamples!==undefined){
    if(!isPublicationSamples(c.densitySamples)){
      throw Error('Source curve requires 257 equally spaced heights between 0 and 1.');
    }
    return{id:'display-'+(j+1),count:null,status:'publication-sampled',values:[...c.densitySamples],rug:[...c.rug]};
   }
   for(const k of c.kernels)if(!k||![k.start,k.end,k.leftPower,k.rightPower,k.height].every(finite)||k.start<0||k.end>1||k.end<=k.start||k.leftPower<=0||k.rightPower<=0||k.height<0||k.height>1)throw Error('Invalid displayed distribution range, shape or height');
   const values=Array.from({length:257},(_,i)=>{const t=i/256;return c.kernels.reduce((s,k)=>{if(t<=k.start||t>=k.end)return s;const u=(t-k.start)/(k.end-k.start),m=k.leftPower/(k.leftPower+k.rightPower);return s+k.height*Math.exp(k.leftPower*Math.log(u/m)+k.rightPower*Math.log((1-u)/(1-m)));},0);});
   if(values.some(v=>!finite(v)||v>1+1e-10))throw Error('Overlapping distributions exceed shared height');
   return{id:'display-'+(j+1),count:null,status:'display-estimate',values,rug:[...c.rug]};
  });
 }
 const densityMax=d.inputKind==='record'?d.options!.densityMax:1;
 const cohorts=source.map((c,j)=>{const density=c.values.map((v,i)=>({value:v,normalized:v/densityMax,x:x(i/256),y:densityBase-height*v/densityMax}));return{id:c.id,sampleCount:c.count,status:c.status,color:d.colors[j]!,density,path:density.length?(area<{x:number;y:number}>().x(p=>p.x).y0(densityBase).y1(p=>p.y).curve(curveMonotoneX)(density)??''):'',rug:c.rug.map(t=>({x:x(t),y1:baseline,y2:baseline+d.rugHeight}))};});
 const loX=Math.min(0,left-d.strokeWidth/2),loY=Math.min(0,top,baseline-d.strokeWidth/2),hiX=Math.max(d.frame[0],left+width+d.strokeWidth/2),hiY=Math.max(d.frame[1],top+height,baseline+d.rugHeight+d.strokeWidth/2);
 const hasOverlap=cohorts[0]!.density.some((p,i)=>Math.min(p.normalized,cohorts[1]!.density[i]?.normalized??0)>1e-12);
 const publication=d.inputKind==='display-proxy'&&d.publication
   ? publicationGeometry(d.publication,d.distributions.map(c=>c.densitySamples??[]),d) : undefined;
 return{unitId,cohorts,hasOverlap,overlapColor:d.overlapColor,rugFrame:{x:left,y:baseline,width,height:d.rugHeight},
   viewBox:(publication?[0,0,...d.frame]:[loX,loY,hiX-loX,hiY-loY])as[number,number,number,number],publication};
}
