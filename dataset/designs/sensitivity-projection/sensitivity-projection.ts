import { polar } from '../_shared/smartadp.ts';

type Point=readonly [number,number];
type Variant='line'|'fan'|'star';
type Ray={id:string;from:Point;to:Point;width:number;ink:string};
type Annotation={shaft:Ray;heads:readonly (readonly Point[])[];text:string;baseline:Point;fontSize:number};
type PrintedLabel={operator:number;path:string;fill:string};

type Display={
  frame:Point; center:Point; radius:number; pointInk:string;
  rays:readonly Ray[]; vertices:readonly Point[]; fill:string; outline:string; outlineWidth:number;
  annotation?:Annotation;
  printedLabels?:readonly PrintedLabel[];
};
type RecordData={point:Point;sensitivities:readonly {id:string;vector:Point|null}[]};
type Options={xDomain:Point;yDomain:Point;directionRadius:number;magnitudeScale:number;axisStart:number};

export type SensitivityProjectionInput =
  | {inputKind:'display-proxy';sourceKey:string;variant:Variant;record:null;display:Display}
  | {inputKind:'record';variant:Variant;record:RecordData|null;options:Options};

const point=(p:Point)=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
const color=(value:string)=>/^#[0-9a-f]{6}$/i.test(value);
const domain=(p:Point)=>point(p)&&p[1]>p[0]&&Number.isFinite(p[1]-p[0]);

function readDisplay(d:Display) {
  const validRay=(r:Ray)=>point(r.from)&&point(r.to)&&Number.isFinite(r.width)&&r.width>=0&&color(r.ink);
  if (!point(d.frame)||d.frame.some(n=>n<=0)||!point(d.center)||
    ![d.radius,d.outlineWidth].every(n=>Number.isFinite(n)&&n>=0)||
    ![d.pointInk,d.fill,d.outline].every(color)||!d.vertices.every(point)||!d.rays.every(validRay)) {
    throw new Error('Invalid source projection fields.');
  }
  const a=d.annotation;
  if (a&&(!validRay(a.shaft)||!a.heads.every(h=>h.length===3&&h.every(point))||
    !point(a.baseline)||!Number.isFinite(a.fontSize)||a.fontSize<=0||typeof a.text!=='string')) {
    throw new Error('Invalid source image dimensions for norm annotation.');
  }
  const labels=d.printedLabels;
  if (labels!==undefined&&(!Array.isArray(labels)||labels.some(label=>
    !label||!Number.isSafeInteger(label.operator)||label.operator<0||
    typeof label.path!=='string'||!/^M [MLCZ\d. -]+$/.test(label.path)||!color(label.fill)
  ))) {
    throw new Error('Invalid printed annotation vector path.');
  }
  return d;
}

function collectRecord(variant:Variant, record:RecordData|null, options:Options) {
  if (!domain(options.xDomain)||!domain(options.yDomain)||
    ![options.directionRadius,options.magnitudeScale,options.axisStart].every(Number.isFinite)||
    options.directionRadius<=0||options.magnitudeScale<0) throw new Error('Invalid projection domain or scale.');
  const frame:Point=[168,168];
  const ink='#231f20';
  const d:Display={frame,center:[84,84],radius:4,pointInk:ink,rays:[],vertices:[],
    fill:'#e6e7e8',outline:ink,outlineWidth:2.1};
  if (record===null) return {...d,state:'unknown' as const};

  const [x,y]=record.point;
  const scale=(n:number,p:Point)=>12+144*((n-p[0])/(p[1]-p[0]));
  const {xDomain,yDomain}=options;
  if (!point(record.point)||x<xDomain[0]||x>xDomain[1]||y<yDomain[0]||y>yDomain[1]) {
    throw new Error('Projected point outside explicit domain.');
  }
  d.center=[scale(x,xDomain),168-scale(y,yDomain)];
  const rows=record.sensitivities;
  if (rows.length>64||variant==='line'&&rows.length>1||
    new Set(rows.map(r=>r.id)).size!==rows.length||rows.some(r=>typeof r.id!=='string'||!r.id.trim()||
      r.vector!==null&&!point(r.vector))) {
    throw new Error('Provide unique subspaces and actual two-dimensional projection vectors.');
  }
  const partial=rows.some(r=>r.vector===null);
  const norms=rows.map(r=>r.vector===null?null:Math.hypot(...r.vector));
  if (norms.some(n=>n!==null&&!Number.isFinite(n))) throw new Error('Projected vector length out of range.');
  if (variant==='star'&&!partial) {
    d.vertices=norms.map((length,i)=>{
      const radius=length!*options.magnitudeScale;
      if (!Number.isFinite(radius)) throw new Error('Star radius out of range.');
      const p=polar(...d.center,radius,options.axisStart%360+360*i/rows.length);
      return [p.x,p.y];
    });
  } else if (variant!=='star') {
    d.rays=rows.flatMap(({id,vector},i)=>{
      const norm=norms[i];
      if (!vector||!norm) return [];
      const a=options.directionRadius*(vector[0]/norm), b=-options.directionRadius*(vector[1]/norm);
      const [cx,cy]=d.center;
      const from:Point=variant==='line'?[cx-a,cy-b]:d.center;
      const to:Point=[cx+a,cy+b];
      if (!point(from)||!point(to)) throw new Error('Direction line out of range.');
      return [{id,from,to,width:2.1,ink}];
    });
    if (variant==='fan'&&!partial&&d.rays.length>1) {
      const heading=(r:Ray)=>Math.atan2(r.to[1]-d.center[1],r.to[0]-d.center[0]);
      const sorted=[...d.rays].sort((a,b)=>heading(a)-heading(b));
      const gaps=sorted.map((r,i)=>heading(sorted[(i+1)%sorted.length])-heading(r)+(i===sorted.length-1?2*Math.PI:0));
      const start=(gaps.indexOf(Math.max(...gaps))+1)%sorted.length;
      d.vertices=[d.center,...sorted.slice(start).concat(sorted.slice(0,start)).map(r=>r.to)];
    }
  }
  return {...d,state:partial?'partial' as const:rows.length?'ready' as const:'empty' as const};
}

export function sensitivityProjectionGeometry(input:SensitivityProjectionInput) {
  if (!['line','fan','star'].includes(input.variant)) throw new Error('Unknown sensitivity mark.');
  if (input.inputKind==='record') return collectRecord(input.variant,input.record,input.options);
  if (input.record!==null||!input.sourceKey) throw new Error('The original projection sample remains unknown in the illustration.');
  return {...readDisplay(input.display),state:'ready' as const};
}

export function sensitivityProjectionViewport(model: ReturnType<typeof sensitivityProjectionGeometry>) {
  let left = 0, top = 0, right = model.frame[0], bottom = model.frame[1];
  function include([x, y]: Point, margin: number) {
    left = Math.min(left, Math.floor(x - margin));
    top = Math.min(top, Math.floor(y - margin));
    right = Math.max(right, Math.ceil(x + margin));
    bottom = Math.max(bottom, Math.ceil(y + margin));
  }
  include(model.center, model.radius + 1);
  for (const ray of model.rays) {
    include(ray.from, ray.width / 2 + 1);
    include(ray.to, ray.width / 2 + 1);
  }
  for (const vertex of model.vertices) include(vertex, 2 * model.outlineWidth + 1);
  return [left, top, right - left, bottom - top] as const;
}
