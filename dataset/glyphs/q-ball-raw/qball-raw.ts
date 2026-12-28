import { frontSurface, type RasterVertex } from '../_shared/surface-raster.ts';
import distribution from './qball-raw-basis.json' with { type: 'json' };

type Vector = [number,number,number];
export interface QBallRawSignal {
  frame: [number,number];
  center: [number,number];
  scale: number;
  view: number;
  radii: number[];
  colorRange: [number,number];
  gain: number;
  support: number[];
}

const light:Vector=[-.37,-.67,.65];
const zero:Vector=[0,0,0];
const palette:Vector[]=[
  [50,61,170],[126,132,204],[215,201,213],[254,243,213],[245,223,114],[244,157,58],[198,43,33],
];
const stops=[0,.19,.37,.52,.67,.83,1];
const clamp=(v:number,lo:number,hi:number)=>Math.min(hi,Math.max(lo,v));
const dot=(a:readonly number[],b:readonly number[])=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];

function normal(a:Vector,b:Vector,c:Vector,inside:Vector):Vector {
  const [ux,uy,uz]=b.map((val,i)=>val-a[i]);
  const [vx,vy,vz]=c.map((val,i)=>val-a[i]);
  const n:Vector=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];
  const radial=a.map((val,i)=>(val+b[i]+c[i])/3-.40*inside[i]);
  const factor=(dot(n,radial)<0 ? -1 : 1)/Math.hypot(...n);
  return [n[0]*factor,n[1]*factor,n[2]*factor];
}

const views=distribution.cameras.map(camera=>{
  const rotate=(p:number[]):Vector=>[dot(camera[0],p),dot(camera[1],p),dot(camera[2],p)];
  const directions=distribution.directions.map(rotate);
  const corners=distribution.corners.map(rotate);
  return distribution.regions.map((indices,cell)=>{
    const axis=directions[cell];
    return indices.flatMap((id,j)=>{
      const a=corners[id], b=corners[indices[(j+1)%indices.length]];
      const make=(hub:Vector,cap:boolean)=>{
        const n=normal(hub,a,b,axis);
        const shade=(.55+.45*Math.max(0,dot(n,light)))*(cap ? 1 : .88);
        return { points:[hub,a,b], shade, cap };
      };
      return [make(axis,true),make(zero,false)];
    });
  });
});

export function rawSignalColor(value:number,range:readonly number[]):Vector {
  const t=Number.isFinite(value) ? clamp((value-range[0])/Math.max(1e-6,range[1]-range[0]),0,1) : 0;
  const high=stops.findIndex((stop,i)=>i>0 && stop>=t);
  const low=high-1, alpha=(t-stops[low])/(stops[high]-stops[low]);
  const a=palette[low],b=palette[high];
  return [a[0]+(b[0]-a[0])*alpha,a[1]+(b[1]-a[1])*alpha,a[2]+(b[2]-a[2])*alpha];
}

export function qBallRawPixels(data:QBallRawSignal) {
  const [w,h]=data.frame;
  const out=new Uint8ClampedArray(w*h*4);
  const view=views[data.view]??views[0];
  const gain=Number.isFinite(data.gain) ? Math.max(0,data.gain) : 0;
  if (!gain) return out;
  const supersample=2;
  const width=w*supersample, height=h*supersample;
  const vertices:RasterVertex[]=[];
  const faces:number[][]=[];
  const wire:boolean[]=[];
  view.forEach((cell,index)=>{
    const value=data.radii[index];
    if (!Number.isFinite(value) || value<=0) return;
    const scale=value*data.scale*gain*supersample;
    for (const face of cell) {
      const start=vertices.length;
      for (const [x,y,z] of face.points) {
        vertices.push([data.center[0]*supersample+x*scale,data.center[1]*supersample+y*scale,
          z*scale,face.shade,index]);
      }
      faces.push([start,start+1,start+2]);
      wire.push(face.cap);
    }
  });
  const colors=data.radii.map(value=>rawSignalColor(value,data.colorRange));
  const raster=frontSurface(vertices,faces,width,height,{faces:wire,width:Math.max(.28,data.scale*.009)*supersample});
  for (let y=0;y<h;y++) for (let x=0;x<w;x++) {
    let a=0,r=0,g=0,b=0;
    for (let j=0;j<supersample;j++) for (let i=0;i<supersample;i++) {
      const s=(y*supersample+j)*width+x*supersample+i;
      if (raster.depth[s]===-Infinity) continue;
      const color=colors[Math.round(raster.field[s])];
      const factor=raster.brightness[s]*(1-.46*(raster.wire?.[s]??0));
      r+=color[0]*factor;g+=color[1]*factor;b+=color[2]*factor;a++;
    }
    if (!a) continue;
    const offset=4*(y*w+x);
    out[offset]=r/a;out[offset+1]=g/a;out[offset+2]=b/a;out[offset+3]=a*255/(supersample*supersample);
  }
  return out;
}
