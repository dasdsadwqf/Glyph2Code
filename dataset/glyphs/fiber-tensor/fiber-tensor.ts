import { projectSurface, surface, type Vec3 } from '../_shared/tensor.ts';
import { tensorCamera } from '../_shared/general-tensor-3d.ts';

type Point = [number,number];
type Rim = { center:Point;radii:Point;angle:number };
export type StressProjection = { top:Rim;bottom:Rim;apex:Point;opening:number };
type Shade = 'reference' | 'admissible' | 'failure' | 'no-admissible';
type Common = { frame:Point;center:Point;camera:Vec3;shade:Shade };
export type FiberTensor = Common & (
  { kind:'orientation'; linear:number;planar:number;scale:number;gamma:number }
  | { kind:'stress';length:number;width:number;shapeExponent:number;stress?:StressProjection }
);

function unit(value:number) {
  return Number.isFinite(value) ? Math.min(1,Math.max(0,value)) : 0;
}

export function fiberAxes(linear:number,planar:number): Vec3 {
  const l=unit(linear);
  const p=Math.min(1-l,unit(planar));
  const s=1-l-p;
  const eigen: Vec3=[l+p/2+s/3,p/2+s/3,s/3];
  const maximum=l+.75*p+.60*s;
  const minimum=.10*l+.05*p;
  const affine = (e:number)=>minimum+(maximum-minimum)*e/eigen[0];
  return [maximum,affine(eigen[1]),affine(eigen[2])];
}

export function fiberOrientation(data:FiberTensor) {
  let axes:Vec3,alpha:number,beta:number,poleZ=false;
  if (data.kind==='orientation') {
    const calculated=fiberAxes(data.linear,data.planar);
    const [x,y,z]=calculated;
    const sum=x+y+z;
    const l=(x-y)/sum,p=2*(y-z)/sum;
    const exponent=(n:number)=>Math.max(.03,(1-n)**Math.max(.01,data.gamma));
    alpha=exponent(Math.min(l,p));
    beta=exponent(Math.max(l,p));
    poleZ=data.linear<data.planar;
    axes=[x*data.scale,y*data.scale,z*data.scale];
  } else {
    const length=Math.max(.1,data.length),width=Math.max(.1,data.width);
    axes=[length,width,width];
    alpha=1;
    beta=Math.min(2,Math.max(.19,data.shapeExponent));
  }
  const camera=tensorCamera(...data.camera);
  return projectSurface(surface(alpha,beta),v=>{
    const a= poleZ ? [v[1],v[2],v[0]] : v;
    return camera([a[0]*axes[0]/44,a[1]*axes[1]/44,a[2]*axes[2]/44]);
  },[-.28,.58,.76]);
}

const colorPairs:Record<Shade,[Vec3,Vec3]> = {
  reference:[[112,23,25],[246,48,40]],
  admissible:[[75,69,6],[252,235,49]],
  failure:[[89,37,7],[255,169,43]],
  'no-admissible':[[101,14,22],[241,47,47]],
};

export function fiberColor(shade:Shade,intensity:number) {
  const tone=unit((intensity-49)/144);
  const [dark,light]=colorPairs[shade];
  const reflectance = .47*tone+.53*tone**3.5;
  return 'rgb('+dark.map((c,i)=>Math.round(c+(light[i]-c)*reflectance)).join(',')+')';
}

export function stressSilhouette(data:StressProjection) {
  const opening=Math.max(.05,Number.isFinite(data.opening) ? data.opening : 1);
  function remap(rim:Rim) {
    const [x,y]=rim.center;
    const [rx,ry]=rim.radii.map(r=>r*opening);
    const a=rim.angle*Math.PI/180;
    const points=Array.from({length:33},(_,i)=>{
      const b=i*Math.PI/32, u=rx*Math.cos(b), v=ry*Math.sin(b);
      return [x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a)] as Point;
    });
    return { rx,ry,x,y,transform:`rotate(${rim.angle},${x},${y})`,points };
  }
  const { apex:[ax,ay] }=data;
  const top=remap(data.top),bottom=remap(data.bottom);
  const bowed = (rim:typeof top)=>'M'+rim.points.map(p=>p.join(',')).join(' L');
  const front=bowed(top)+` Q${ax-top.rx*.30},${ay} ${ax},${ay} Q${ax+top.rx*.30},${ay} ${top.points[0].join(',')}Z`;
  const skirt=bowed(bottom)+` Q${ax-bottom.rx*.68},${ay+bottom.ry*.53} ${ax},${ay} Q${ax+bottom.rx*.68},${ay+bottom.ry*.53} ${bottom.points[0].join(',')}Z`;
  return { top,bottom,front,skirt };
}
