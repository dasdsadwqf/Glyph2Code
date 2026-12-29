import type {SmartBrushData} from './smart-brush';

type Box = readonly [left: number, top: number, right: number, bottom: number];
type Pair = readonly [number, number];
type RGB = readonly [number, number, number];
type Edge = readonly [slope: number, intercept: number];
export interface NativeBinHalf {
  readonly bin: number;
  readonly side: 'left' | 'right';
  readonly color: RGB;
  readonly anchor: number;
  readonly firstX: number;
  readonly lastX: number;
  readonly edges: readonly [top: Edge, bottom: Edge];
}
export interface SmartBrushNativePublication {
  readonly instance: string;
  readonly nativeSize: Pair;
  readonly sourceImageGrid4x: Box;
  readonly sourceWindow4x: Box;
  readonly nativeTile: Box;
  readonly axisNativeColumns: readonly number[];
  readonly bins: readonly NativeBinHalf[];
  readonly arrow: {
    readonly stem: readonly [startY: number, shoulderY: number, left: number, right: number];
    readonly head: readonly [shoulderY: number, endY: number, left: number, right: number];
    readonly rgb: RGB;
  };
}

const roundEven = (value: number) => {
  const l = Math.floor(value);
  return value - l === .5 && l % 2 === 0 ? l : Math.round(value);
};
const black: RGB = [0,0,0];
const integer = Number.isSafeInteger;
const box = (values: Box) => values.length === 4 && values.every(integer) && values[0] < values[2] && values[1] < values[3];

function paintNative(p: SmartBrushNativePublication, include: ReadonlySet<string>) {
  const [x0,y0,x1,y1] = p.nativeTile;
  const width = x1-x0, height = y1-y0;
  const result = new Uint8ClampedArray(width*height*3).fill(255);
  const paint = (x: number,y: number,c: RGB) => {
    if (x<x0 || x>=x1 || y<y0 || y>=y1) return;
    result.set(c,3*((y-y0)*width+x-x0));
  };
  const span = (y: number,left: number,right: number,c: RGB) => {
    for(let x=Math.max(x0,left);x<Math.min(x1,right);x++) paint(x,y,c);
  };
  if (include.has('axis')) {
    for (const x of p.axisNativeColumns) for (let y=y0;y<y1;y++) paint(x,y,black);
  }
  const strips = p.bins.filter(bin=>include.has('bin'+bin.bin)).flatMap(b => {
    return Array.from({length:b.lastX-b.firstX},(_,i)=>{
      const x=b.firstX+i, dx=x-b.anchor;
      const top=roundEven(b.edges[0][0]*dx+b.edges[0][1]);
      const bottom=roundEven(b.edges[1][0]*dx+b.edges[1][1]);
      return {x,top,bottom,color:b.color};
    });
  });
  // A one-native-pixel outline surrounds the union of filled strips. Adjacent strips share the outline.
  for (const {x,top,bottom} of strips) for(let y=top-1;y<=bottom;y++) span(y,x-1,x+2,black);
  for (const {x,top,bottom,color} of strips) for(let y=top;y<bottom;y++) paint(x,y,color);
  if (include.has('arrow0')) {
    const {stem:[start,shoulder,l,r],head:[,end,headLeft,headRight],rgb} = p.arrow;
    span(start-1,l-1,r+1,black);
    for(let y=start;y<shoulder;y++) {
      span(y,l-1,r+1,black);
      span(y,l,r,rgb);
    }
    span(shoulder-1,headLeft-1,l,black);
    span(shoulder-1,r,headRight+1,black);
    for(let y=shoulder;y<end;y++) {
      const rise=y-shoulder;
      span(y,headLeft+rise-1,headRight-rise+1,black);
      span(y,headLeft+rise,headRight-rise,rgb);
    }
    span(end,headLeft+end-shoulder-2,headRight-end+shoulder+2,black);
  }
  const sample = (x:number,y:number,c:number) => {
    if(x<x0||x>=x1||y<y0||y>=y1) return 255;
    return result[3*((y-y0)*width+x-x0)+c];
  };
  return sample;
}

type Contribution = {index:number;weight:number};
function contributors(pixel: number, origin:number, extent:number, samples:number): Contribution[] {
  const ratio=extent/samples;
  const position=pixel-origin+.5, center=position/ratio-.5;
  const start=Math.max(0,Math.ceil(center-1/ratio)), end=Math.min(samples-1,Math.floor(center+1/ratio));
  const taps: Contribution[]=[];
  let sum=0, peak=0;
  for(let i=start;i<=end;i++) {
    const distance=Math.abs(position-(i+.5)*ratio);
    const cubic=distance<1 ? (1-distance)**2*(1+2*distance) : 0;
    const weight=Math.round(256*cubic*ratio);
    if (weight===0) continue;
    if (taps.length===0||weight>taps[peak].weight) peak=taps.length;
    taps.push({index:i,weight});sum+=weight;
  }
  if(taps.length===0) throw Error('Invalid source image sampling position');
  taps[peak].weight+=256-sum;
  return taps;
}

export function renderSmartBrushNativePublication(data: SmartBrushData, recipe: SmartBrushNativePublication, include?: ReadonlySet<string>) {
  if(data.inputKind!=='display-proxy' || data.record!==null || !data.sourceEvidence ||
    typeof data.sourceEvidence.sourcePDFSHA256!=='string' || !data.sourceEvidence.sourcePDFSHA256.startsWith(recipe.instance.slice(0,12)) ||
    recipe.instance.split(':').at(-1)!==String(data.sourceEvidence.n)) throw Error('Invalid published instance');
  const [x0,y0,x1,y1]=recipe.sourceWindow4x;
  const [left,top,right,bottom]=recipe.sourceImageGrid4x;
  const [nw,nh]=recipe.nativeSize, width=x1-x0,height=y1-y0;
  if(!box(recipe.sourceWindow4x)||!box(recipe.sourceImageGrid4x)||!box(recipe.nativeTile)||
    ![nw,nh].every(integer)||nw<right-left||nh<bottom-top||width*height>262144||
    x0<left||y0<top||x1>right||y1>bottom||width!==data.frame[0]||height!==data.frame[1]||
    x0!==data.sourceEvidence.workingPixelOrigin?.[0]||y0!==data.sourceEvidence.workingPixelOrigin?.[1]||
    recipe.bins.length!==2*data.displayBins.length||data.displayArrows.length!==1||data.displayArrows[0].direction!=='below') throw Error('Invalid native source canvas or layer');
  const roles=['axis',...data.displayBins.map((_,i)=>'bin'+i),'arrow0'];
  const sample=paintNative(recipe,include??new Set(roles));
  const xWeights=Array.from({length:width},(_,x)=>contributors(x+x0,left,right-left,nw));
  const yWeights=Array.from({length:height},(_,y)=>contributors(y+y0,top,bottom-top,nh));
  const rgba=new Uint8ClampedArray(width*height*4).fill(255);
  for(let y=0;y<height;y++) for(let x=0;x<width;x++) for(let channel=0;channel<3;channel++) {
    let v=128;
    for (const row of yWeights[y]) {
      let h=128;
      for (const col of xWeights[x]) h+=sample(col.index,row.index,channel)*col.weight;
      v+=(h>>8)*row.weight;
    }
    rgba[(y*width+x)*4+channel]=v>>8;
  }
  return {width,height,rgba,roles};
}
