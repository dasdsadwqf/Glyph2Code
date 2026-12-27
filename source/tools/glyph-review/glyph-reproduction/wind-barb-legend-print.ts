import {applyWindBarbStrokeOptics, validWindBarbStrokeOptics, type WindBarbStrokeOptics} from './wind-barb-stroke-optics.ts';
import {affineBilinearChannel, affineSampleAxis} from './lifelines-pdf-sampling.ts';
import {quantize} from './publication-jpeg-sampling.ts';
import type {WindBarbGeometry} from './wind-barb-record.ts';

type Pair = readonly [number,number];
type Bounds = readonly [number,number,number,number];
export interface WindBarbLegendPrint {
  nativeSize: Pair;
  deviceBounds: Bounds;
  outputBounds: Bounds;
  anchor: Pair;
  lineCap: 'butt' | 'square';
  scale: 1 | 2;
  softness: number;
  quantization: number[];
  /** Native-pixel distance range for a single weak print level on the outside of a full feather. */
  fullFeatherFringe?: Pair;
  /** Weak inner-side print level within a fractional interval of a full feather. */
  fullFeatherInnerFringe?: { distance: Pair; span: Pair };
  strokeOptics?: WindBarbStrokeOptics;
}

type FeatherLayout = Pick<WindBarbGeometry, 'angle' | 'feathers'>;

export function windBarbLegendPrintPlan(spec: WindBarbLegendPrint, size: Pair) {
  const integers=(value: readonly number[],length:number) =>
    Array.isArray(value) && value.length===length && value.every(Number.isSafeInteger);
  if (!spec || !integers(spec.nativeSize,2) || !integers(spec.deviceBounds,4) || !integers(spec.outputBounds,4) ||
    !Array.isArray(spec.anchor) || spec.anchor.length!==2 || !spec.anchor.every(Number.isFinite) ||
    (spec.lineCap!=='butt' && spec.lineCap!=='square') || (spec.scale!==1 && spec.scale!==2) ||
    !Number.isFinite(spec.softness) || spec.softness<0 || !integers(spec.quantization,64) ||
    spec.quantization.some(step=>step<1 || step>255)) throw Error('Invalid wind barb publication settings');
  if (spec.strokeOptics && !validWindBarbStrokeOptics(spec.strokeOptics)) {
    throw Error('Invalid wind barb stroke optics settings');
  }
  const inner = spec.fullFeatherInnerFringe;
  for (const band of [spec.fullFeatherFringe, inner?.distance]) {
    if (band !== undefined && (!Array.isArray(band) || band.length !== 2 || !band.every(Number.isFinite) ||
        band[0] <= 0 || band[1] < band[0])) throw Error('Invalid wind barb publication fringe');
  }
  if (inner !== undefined && (!inner || !Array.isArray(inner.span) || inner.span.length !== 2 ||
      !inner.span.every(Number.isFinite) || inner.span[0] < 0 || inner.span[1] > 1 ||
      inner.span[1] < inner.span[0] || !Array.isArray(inner.distance))) {
    throw Error('Invalid wind barb inner feather fringe');
  }
  const [w,h]=spec.nativeSize;
  const [left,top,right,bottom]=spec.deviceBounds;
  const [x0,y0,x1,y1]=spec.outputBounds;
  if (w<1 || h<1 || x0<left || y0<top || x1>right || y1>bottom ||
      x1<=x0 || y1<=y0 || x1-x0!==size[0] || y1-y0!==size[1]) {
    throw Error('Invalid wind barb publication frame');
  }
  return spec;
}

function applyFullFeatherFringe(native: Float64Array, stride: number, spec: WindBarbLegendPrint, layout: FeatherLayout, range: Pair, side=1, span: Pair=[0,1]) {
  const {nativeSize: [width, height], anchor} = spec;
  const theta = (layout.angle ?? 0) * Math.PI / 180;
  const cos = Math.cos(theta), sin = Math.sin(theta);
  const segments = layout.feathers.map(({kind, x1, y1, x2, y2}) => ({
    kind, x: anchor[0] + x1*cos-y1*sin, y: anchor[1] + x1*sin+y1*cos,
    dx: (x2-x1)*cos-(y2-y1)*sin, dy: (x2-x1)*sin+(y2-y1)*cos,
  }));
  const full = segments.filter(segment => segment.kind === 'full');
  if (!full.length) return;
  const [inner, outer] = range;
  const bounds = (start: number[], end: number[], limit: number): Pair => [
    Math.max(0, Math.ceil((Math.min(...start, ...end) - outer - 4)/8)*8),
    Math.min(limit - 8, Math.floor((Math.max(...start, ...end) + outer - 4)/8)*8),
  ];
  const [left, right] = bounds(full.map(s=>s.x), full.map(s=>s.x+s.dx), width);
  const [top, bottom] = bounds(full.map(s=>s.y), full.map(s=>s.y+s.dy), height);
  for (let y = top; y <= bottom; y += 8) {
    for (let x = left; x <= right; x += 8) {
      let nearest = Infinity;
      let outsideFullFeather = false;
      for (const s of segments) {
        const a = x+4-s.x, b = y+4-s.y;
        const length = Math.hypot(s.dx, s.dy);
        if (!length) continue;
        const position = (a*s.dx+b*s.dy)/(length*length);
        const along = Math.max(0, Math.min(1, position));
        const distance = (a-along*s.dx)**2+(b-along*s.dy)**2;
        if (distance >= nearest) continue;
        nearest = distance;
        const perpendicular = side * (s.dy*a-s.dx*b)/length;
        outsideFullFeather = s.kind === 'full' && position >= span[0] && position <= span[1] && perpendicular >= inner && perpendicular <= outer;
      }
      if (!outsideFullFeather) continue;
      const rows = Array.from({length: 8}, (_, i) => (y+i)*stride+x);
      if (rows.every(start=>native.subarray(start,start+8).every(sample=>sample===255))) {
        // A weak block adds one native gray step and leaves generated ink untouched.
        rows.forEach(start=>native.fill(254,start,start+8));
      }
    }
  }
}

export function windBarbLegendPrintGray(source: Uint8Array, spec: WindBarbLegendPrint, layout?: FeatherLayout) {
  const [width,height]=spec.nativeSize;
  if (source.length!==width*height) throw Error('Unexpected wind barb raster size');
  const stride=Math.ceil(width/8)*8;
  const paddedHeight=Math.ceil(height/8)*8;
  const native=new Float64Array(stride*paddedHeight);
  for (let y=0;y<paddedHeight;y++) {
    const row=Math.min(y,height-1)*width;
    for (let x=0;x<stride;x++) native[y*stride+x]=source[row+Math.min(x,width-1)]!;
  }
  if (spec.fullFeatherFringe) {
    if (!layout) throw Error('Wind barb feather fringe needs geometry');
    applyFullFeatherFringe(native,stride,spec,layout,spec.fullFeatherFringe);
  }
  if (spec.fullFeatherInnerFringe) {
    if (!layout) throw Error('Wind barb inner feather fringe needs geometry');
    const {distance,span} = spec.fullFeatherInnerFringe;
    applyFullFeatherFringe(native,stride,spec,layout,distance,-1,span);
  }
  quantize(native,stride,paddedHeight,spec.quantization);

  const [left,top,right,bottom]=spec.deviceBounds;
  const [x0,y0,x1,y1]=spec.outputBounds;
  const columns=affineSampleAxis(x1-x0,x0-left,right-left,width);
  const rows=affineSampleAxis(y1-y0,y0-top,bottom-top,height);
  const samples=new Uint8Array(columns.length*rows.length);
  let i=0;
  for (const y of rows) {
    for (const x of columns) {
      const a=y.first*stride, b=y.second*stride;
      samples[i++]=affineBilinearChannel(native[a+x.first]!,native[a+x.second]!,
        native[b+x.first]!,native[b+x.second]!,x.fraction,y.fraction);
    }
  }
  return samples;
}

async function nativeGray(svg: SVGSVGElement, spec: WindBarbLegendPrint) {
  const clone=svg.cloneNode(true) as SVGSVGElement;
  const [width,height]=spec.nativeSize;
  const scale=spec.scale;
  clone.removeAttribute('style');
  clone.setAttribute('width',String(width*scale));
  clone.setAttribute('height',String(height*scale));
  clone.setAttribute('viewBox',`0 0 ${width} ${height}`);
  clone.querySelectorAll('[clip-path]').forEach(node=>node.removeAttribute('clip-path'));
  const background=clone.querySelector('[data-layer="background"]')!;
  background.setAttribute('x','0');
  background.setAttribute('y','0');
  background.setAttribute('width',String(width));
  background.setAttribute('height',String(height));
  clone.querySelector('[data-layer="placement"]')!.setAttribute('transform',`translate(${spec.anchor.join(' ')})`);
  clone.querySelector('[data-layer="barb"]')!.setAttribute('stroke-linecap',spec.lineCap);
  clone.querySelector('feGaussianBlur')?.setAttribute('stdDeviation',String(spec.softness));
  if (spec.strokeOptics) applyWindBarbStrokeOptics(clone, spec.strokeOptics);
  const xml=new XMLSerializer().serializeToString(clone);
  const url=URL.createObjectURL(new Blob([xml],{type:'image/svg+xml'}));
  try {
    const image=new Image();
    image.src=url;
    await image.decode();
    const canvas=document.createElement('canvas');
    canvas.width=width*scale;
    canvas.height=height*scale;
    const ctx=canvas.getContext('2d');
    if (!ctx) throw Error('Wind barb publication raster is unavailable');
    ctx.fillStyle='white';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(image,0,0);
    const imageData=ctx.getImageData(0,0,canvas.width,canvas.height).data;
    const red=(index:number)=>imageData[index*4]!;
    return Uint8Array.from({length:width*height},(_,i)=>{
      if (scale===1) return red(i);
      const a=Math.floor(i/width)*2*canvas.width+(i%width)*2;
      const b=a+canvas.width;
      return Math.round((Math.round((red(a)+red(a+1))*.5)+Math.round((red(b)+red(b+1))*.5))*.5);
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function windBarbPrintSamples(svg: SVGSVGElement, spec: WindBarbLegendPrint, layout?: FeatherLayout) {
  return windBarbLegendPrintGray(await nativeGray(svg,spec),spec,layout);
}

export function paintWindBarbPrint(canvas: HTMLCanvasElement, samples: Uint8Array) {
  const ctx=canvas.getContext('2d');
  if (!ctx || canvas.width*canvas.height!==samples.length) throw Error('Wind barb publication viewport mismatch');
  const result=ctx.createImageData(canvas.width,canvas.height);
  samples.forEach((value,i)=> {
    result.data.fill(value,4*i,4*i+3);
    result.data[4*i+3]=255;
  });
  ctx.putImageData(result,0,0);
}
