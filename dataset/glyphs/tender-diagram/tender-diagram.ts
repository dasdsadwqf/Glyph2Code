import { tenderFill, tenderMesh, tenderProjected } from '../_shared/tender.ts';
import type { Vec3 } from '../_shared/tensor.ts';

type Outline = { axes: [number,number]; exponent: number; rotation: number };
type XY = readonly [number,number];

export interface FlatTenderData {
  kind: 'flat';
  mode: 'red' | 'blue' | 'aligned' | 'checker';
  first: Outline;
  second: Outline;
  phase: 0 | 1;
}

export interface SpatialTenderData {
  kind: 'spatial';
  mode: 'red' | 'blue' | 'aligned' | 'original' | 'aligned-transparent' | 'original-transparent' | 'checker';
  first: [number,number,number];
  second: [number,number,number];
  firstView: [number,number,number];
  secondView: [number,number,number];
  checkerView: [number,number,number];
  phase: 0 | 1;
}

export type TenderDiagramData = FlatTenderData | SpatialTenderData;
type Segment = { d: string; stroke: 'red' | 'blue' | 'black'; role: 'outline' | 'occluded' | 'axis' };
const palette: [Vec3,Vec3] = [[61,74,160],[171,20,56]];
const names = ['blue','red'] as const;
const bounded = (n: number, low: number, high: number) =>
  Number.isFinite(n) ? Math.min(high,Math.max(low,n)) : low;
const radians = (n: number) => (Number.isFinite(n) ? n : 0)*Math.PI/180;

function transform([x,y]: XY, rotation: number): XY {
  const angle = radians(rotation);
  return [x*Math.cos(angle)-y*Math.sin(angle),x*Math.sin(angle)+y*Math.cos(angle)];
}

function lookup(shape: Outline, angle: number): XY {
  const exponent = 2/bounded(shape.exponent,1,30);
  const power = (x: number) => Math.sign(x)*Math.abs(x)**exponent;
  return transform([
    bounded(shape.axes[0],.001,2)*power(Math.cos(angle)),
    bounded(shape.axes[1],.001,2)*power(Math.sin(angle)),
  ],shape.rotation);
}

function inside(shape: Outline, point: XY) {
  const [x,y] = transform(point,-shape.rotation);
  const n = bounded(shape.exponent,1,30);
  return (Math.abs(x)/bounded(shape.axes[0],.001,2))**n +
    (Math.abs(y)/bounded(shape.axes[1],.001,2))**n < 1;
}

function points(shape: Outline, start: number, length: number, count: number) {
  return Array.from({length:count+1},(_,i) => lookup(shape,start+length*i/count));
}

function line(coords: readonly XY[]) {
  return `M${coords.map(p=>p.map(x=>x.toFixed(5)).join(',')).join(' L')}`;
}

export function flatTenderPaths(data: FlatTenderData): Segment[] {
  const shapes = [data.first,data.second];
  if (data.mode==='blue' || data.mode==='red') {
    const index = data.mode==='red' ? 1 : 0;
    return [{ d: line(points(shapes[index],0,2*Math.PI,384))+' Z', stroke:names[index], role:'outline' }];
  }
  if (data.mode==='aligned') {
    return shapes.flatMap((shape,index) => {
      const outline = points(shape,0,2*Math.PI,384);
      const runs: { occluded: boolean; coords: XY[] }[] = [];
      for (let i=1;i<outline.length;i++) {
        const occluded = inside(shapes[1-index],outline[i]);
        const last = runs.at(-1);
        if (last?.occluded===occluded) last.coords.push(outline[i]);
        else runs.push({ occluded,coords:[outline[i-1],outline[i]] });
      }
      return runs.map(({occluded,coords}): Segment => ({
        d:line(coords), stroke:names[index],role:occluded ? 'occluded' : 'outline',
      }));
    });
  }
  const aligned = [data.first,{ ...data.second,rotation:data.first.rotation }];
  const parts = Array.from({length:4},(_,i): Segment => {
    const member=(i%2)^data.phase;
    const start=i*Math.PI/2;
    const end=start+Math.PI/2;
    const current=aligned[member], other=aligned[1-member];
    const coords=points(current,start,Math.PI/2,96);
    if (current.axes[i%2]>other.axes[i%2]) coords.unshift(lookup(other,start));
    if (current.axes[(i+1)%2]>other.axes[(i+1)%2]) coords.push(lookup(other,end));
    return { d:line(coords),stroke:names[member],role:'outline' };
  });
  const axes = [0,1].map(i => {
    const angle = i*Math.PI/2;
    const smaller = aligned[0].axes[i]<aligned[1].axes[i] ? aligned[0] : aligned[1];
    return { d:line([lookup(smaller,angle+Math.PI),lookup(smaller,angle)]),stroke:'black',role:'axis' } as const;
  });
  return [...axes,...parts];
}

export function flatTenderViewport(paths: readonly Segment[]) {
  let extent = 1.3;
  // Include the .019-wide strokes' default miter limit without changing
  // the centered axes, checker phase or the original minimum frame.
  for (const part of paths) for (const [,x,y] of part.d.matchAll(/[ML]([^, ]+),([^ Z]+)/g)) {
    extent = Math.max(extent,Math.abs(Number(x))+.04,Math.abs(Number(y))+.04);
  }
  const radius = Math.ceil(extent*10000)/10000;
  return `${-radius} ${-radius} ${2*radius} ${2*radius}`;
}

export function spatialTenderLayers(data: SpatialTenderData) {
  if (data.mode==='checker') {
    const [yaw,pitch,roll] = data.checkerView;
    const mesh=tenderMesh({ ...data,yaw,pitch,roll,firstScale:1,secondScale:1,scheme:'individual-dual' });
    return [{ alpha:1,faces:mesh.map(face => ({ ...face,fill:tenderFill(palette[face.member],face.shade) })) }];
  }
  const first=tenderProjected(data.first,data.firstView).map(face => ({...face,fill:tenderFill(palette[0],face.shade)}));
  const view=data.mode.startsWith('aligned') ? data.firstView : data.secondView;
  const second=tenderProjected(data.second,view).map(face => ({...face,fill:tenderFill(palette[1],face.shade)}));
  if (data.mode==='blue') return [{ alpha:1,faces:first }];
  if (data.mode==='red') return [{ alpha:1,faces:second }];
  if (data.mode.endsWith('transparent')) return [{ alpha:1,faces:first },{ alpha:.64,faces:second }];
  return [{ alpha:1,faces:[...first,...second].sort((a,b) => a.depth-b.depth) }];
}
