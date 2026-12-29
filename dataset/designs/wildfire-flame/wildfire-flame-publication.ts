import type {WildfireCountRecord,WildfireFlameInput} from './wildfire-flame';
import publication from './wildfire-flame-publication-profile.json';

type Point = [number,number];
type Box = [number,number,number,number];
type Source = {
  record: WildfireCountRecord; sourceRange: Box; fixed: Box; outer: Box; inner: Box;
  innerTip: Point; pal: [number[],number[],number[],number[],number[]]; imageAt4x: Box;
};
type Display = Extract<WildfireFlameInput,{inputKind:'display-proxy'}>;
type Segment = [string,Point[]];
const sourceCases=publication.cases as unknown as Record<string,Source|undefined>;
const outline=publication.outerPath as unknown as Segment[];
const supersample=8;
const stroke=.3;
const diffusion=.6;

function sameRecord(a:WildfireCountRecord,b:WildfireCountRecord) {
  return a.startYear===b.startYear && a.endYear===b.endYear
    && a.averageAnnualCount===b.averageAnnualCount && a.approximate===b.approximate;
}

export function isWildfirePublicationDisplay(data:WildfireFlameInput,source:WildfireFlameInput|undefined,key?:string): data is Display {
  const profile=key===undefined?undefined:sourceCases[key];
  if (!profile || data.inputKind!=='display-proxy' || source?.inputKind!=='display-proxy') return false;
  return sameRecord(data.record,profile.record) && sameRecord(data.record,source.record)
    && JSON.stringify(data.display)===JSON.stringify(source.display);
}

export function wildfirePublicationGeometry(key:string,record:WildfireCountRecord) {
  const profile=sourceCases[key];
  if (!profile) throw Error('No source sampling settings for this instance.');
  const value=record.averageAnnualCount;
  if (value===null || value===0) return null;
  if (!Number.isFinite(value) || value<0) throw Error('Invalid annual mean count.');
  const ratio=value/profile.record.averageAnnualCount!;
  if (!Number.isFinite(ratio) || ratio>80) throw Error('Annual mean count out of display range.');
  const [x,y,w,h]=profile.outer;
  const center=x+.5*w,base=y+h;
  function resize([left,top,width,height]:Box): Box {
    return [center+(left-center)*ratio,base+(top-base)*ratio,width*ratio,height*ratio];
  }
  return {profile,outer:resize(profile.outer),inner:resize(profile.inner)};
}

function innerSegments(tip:Point): Segment[] {
  return [
    ['c',[[.54,1],[.29,1],[.1,.89],[.05,.69]]], ['c',[[.05,.69],[.01,.60],[.03,.54],[.04,.51]]],
    ['c',[[.04,.51],[.13,.60],[.18,.63],[.30,.65]]], ['c',[[.3,.65],[.27,.47],[.37,.16],tip]],
    ['c',[tip,[.49,.3],[.51,.47],[.64,.56]]],
    ['c',[[.64,.56],[.78,.54],[.93,.33],[.98,.20]]], ['c',[[.98,.20],[.97,.56],[.98,.95],[.54,1]]],
  ];
}

function drawPath(segments:Segment[],[x,y,w,h]:Box) {
  const path=new Path2D();
  const point=([a,b]:Point): Point=>[x+a*w,y+b*h];
  path.moveTo(...point(segments[0]![1][0]!));
  for (const [command,anchors] of segments) {
    if (command==='c') path.bezierCurveTo(...point(anchors[1]!),...point(anchors[2]!),...point(anchors[3]!));
    else path.lineTo(...point(anchors[1]!));
  }
  path.closePath();
  return path;
}

function paintNative(geometry:NonNullable<ReturnType<typeof wildfirePublicationGeometry>>) {
  const {profile,outer,inner}=geometry;
  const [left,top,right,bottom]=profile.sourceRange;
  const width=right-left,height=bottom-top;
  const canvas=document.createElement('canvas');
  canvas.width=width*supersample; canvas.height=height*supersample;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if (!ctx) throw Error('This browser cannot render the published flame.');
  ctx.scale(supersample,supersample);
  ctx.translate(-left,-top);
  ctx.fillStyle='#ffffff';
  ctx.fillRect(left,top,width,height);

  const [bright,dark,innerPaint,outerEdge,innerEdge]=profile.pal;
  const color=(rgb:number[])=>`rgb(${rgb.join(',')})`;
  const parent=drawPath(outline,outer);
  const core=drawPath(innerSegments(profile.innerTip),inner);
  const gradient=ctx.createLinearGradient(0,outer[1],0,outer[1]+outer[3]);
  gradient.addColorStop(0,color(bright)); gradient.addColorStop(1,color(dark));
  ctx.fillStyle=gradient;
  ctx.fill(parent);
  ctx.lineJoin='round';
  ctx.lineWidth=stroke;
  ctx.strokeStyle=color(outerEdge);
  ctx.stroke(parent);
  ctx.save();
  ctx.clip(parent);
  ctx.fillStyle=color(innerPaint);
  ctx.fill(core);
  ctx.strokeStyle=color(innerEdge);
  ctx.lineWidth=.375;
  ctx.stroke(core);
  ctx.restore();

  const high=ctx.getImageData(0,0,canvas.width,canvas.height);
  return reduceNative(high);
}

function areaKernel() {
  const sigma=diffusion*supersample;
  const radius=Math.ceil(3.5*sigma);
  const kernel=Array.from({length: radius*2+1},(_,i)=>Math.exp(-.5*((i-radius)/sigma)**2));
  const total=kernel.reduce((a,b)=>a+b,0);
  return {radius,weights:kernel.map(w=>w/total)};
}

// Fold the Gaussian and the unit-pixel average together once per native axis.
function cover(highLength:number) {
  const {radius,weights}=areaKernel();
  return Array.from({length:highLength/supersample},(_,i)=>{
    const indices=new Map<number,number>();
    for (let s=0;s<supersample;s++) {
      for (const [offset,weight] of weights.entries()) {
        const pixel=Math.max(0,Math.min(highLength-1,i*supersample+s+offset-radius));
        indices.set(pixel,(indices.get(pixel)??0)+weight/supersample);
      }
    }
    return Array.from(indices.entries());
  });
}

function reduceNative(high:ImageData) {
  const horizontal=cover(high.width),vertical=cover(high.height);
  const width=horizontal.length,height=vertical.length;
  const line=new Float32Array(width*high.height*3),out=new Uint8ClampedArray(width*height*3);
  for (let y=0;y<high.height;y++) for (const [x,weights] of horizontal.entries()) {
    const dst=(y*width+x)*3, source=y*high.width*4;
    for (const [j,w] of weights) {
      const k=source+j*4;
      for (let c=0;c<3;c++) line[dst+c]!+=high.data[k+c]!*w;
    }
  }
  for (const [y,weights] of vertical.entries()) for (let x=0;x<width;x++) {
    for (let c=0;c<3;c++) {
      let v=0;
      for (const [j,w] of weights) v+=line[(j*width+x)*3+c]!*w;
      out[(y*width+x)*3+c]=v;
    }
  }
  return {data:out,width,height};
}

function integrate(x:number) {
  if (x<=-1) return 0;
  if (x<0) return (x+1)**2/2;
  return x>=1?1:1-(1-x)**2/2;
}

function footprints(count:number,planeStart:number,nativeSize:number,offset:number,scale:number,nativeStart:number) {
  return Array.from({length:count},(_,i)=>{
    const low=(i+planeStart-offset)/scale-nativeStart-.5,high=low+1/scale;
    const weights:[number,number][]=[];
    let white=1;
    for (let j=Math.max(0,Math.floor(low));j<=Math.min(nativeSize-1,Math.ceil(high));j++) {
      const w=(integrate(high-j)-integrate(low-j))*scale;
      weights.push([j,w]);
      white-=w;
    }
    return {weights,white:Math.max(0,white)};
  });
}

export function wildfirePublicationPixels(key:string,record:WildfireCountRecord) {
  const active=wildfirePublicationGeometry(key,record), profile=sourceCases[key]!;
  const [ox,oy,sx,sy]=profile.imageAt4x;
  const [left,top]=profile.sourceRange;
  const [a,b,c,d]=profile.fixed,width=c-a,height=d-b;
  const rgba=new Uint8ClampedArray(width*height*4).fill(255);
  if (!active) return {width,height,rgba};
  const native=paintNative(active);
  const columns=footprints(width,a,native.width,ox,sx,left);
  const rows=footprints(height,b,native.height,oy,sy,top);
  for (const [y,ry] of rows.entries()) for (const [x,rx] of columns.entries()) {
    const white=(ry.white+rx.white-ry.white*rx.white)*255;
    for (let c=0;c<3;c++) {
      let sum=white;
      for (const [i,wy] of ry.weights) for (const [j,wx] of rx.weights) sum+=native.data[(i*native.width+j)*3+c]!*wy*wx;
      rgba[(y*width+x)*4+c]=sum;
    }
  }
  return {width,height,rgba};
}
