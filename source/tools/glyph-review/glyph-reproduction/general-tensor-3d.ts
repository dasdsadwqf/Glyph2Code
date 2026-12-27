import type { Vec3 } from './tensor';

export interface GeneralTensor3dData {
  eigenvalues: [number,number,number];
  yaw: number;
  pitch: number;
  roll: number;
  sharpness: number;
  row: number;
  column: number;
  figure: number;
}

const SQRT_HALF = Math.SQRT1_2;
const PLANES = [[0,1,2],[1,2,0],[2,0,1]] as const;
const unit = (n: number) => Number.isFinite(n) ? Math.min(1,Math.max(0,n)) : 0;
const length = (n: number) => Number.isFinite(n) ? Math.max(0,n) : 0;

function bernsteinRoot(first: number,middle: number,last: number) {
  if (first<=1e-15) return 0;
  if (last>=-1e-15) return 1;
  let low=0, high=1;
  for (let i=0;i<28;i++) {
    const t=(low+high)/2;
    const u=1-t;
    if (first*u*u+2*middle*u*t+last*t*t > 0) low=t;
    else high=t;
  }
  return (low+high)/2;
}

function octantPlane(i: number,axis: Vec3,beta: Vec3,sharpness: number): Vec3 {
  const [a,b,z]=PLANES[i];
  const [l1,l2,l3]=[axis[a],axis[b],axis[z]];
  const tau = Math.min(l1,l2)/Math.max(l1,l2,1e-15);
  const mu = .75+2*(tau-.5)**3; // Equation (6), gamma=0, including the cubic transfer.
  const average=(l1+l2)/2;
  const nu=.5+.5*(2*average*l3/Math.max(average**2+l3**2,1e-30))**sharpness;
  const [b1,b2,b3]=[beta[a],beta[b],beta[z]];
  const u=bernsteinRoot(b2,SQRT_HALF*mu*(b2-b1),-b1);
  const u0=(1-u)**2, u1=2*u*(1-u)*SQRT_HALF, u2=u*u;
  const x=u0+mu*u1, y=u2+mu*u1, w=u0+u1+u2;
  const sum=b1+b2;
  const v=bernsteinRoot(b3*(x+y),nu*SQRT_HALF*(b3*(x+y)-sum*w),-sum*w);
  const v0=(1-v)**2, v1=2*v*(1-v)*SQRT_HALF, v2=v*v;
  const denominator=(v0+v1+v2)*w;
  const result: [number,number,number]=[0,0,0];
  result[a]=l1*(v0+nu*v1)*x/denominator;
  result[b]=l2*(v0+nu*v1)*y/denominator;
  result[z]=l3*(nu*v1+v2)/(v0+v1+v2);
  return result;
}

export function blendedOctant(axis: Vec3,beta: Vec3,sharpness: number): Vec3 {
  if (beta.some(p=>p===1)) return [axis[0]*beta[0],axis[1]*beta[1],axis[2]*beta[2]];
  let weights=PLANES.map(([a,b,c])=>Math.abs((axis[c]-axis[a])*(axis[c]-axis[b])*axis[a]*axis[b]));
  if (weights.every(w=>w<1e-22)) weights=[1,1,1];
  const total=weights.reduce((sum,w)=>sum+w,0);
  const result: [number,number,number]=[0,0,0];
  for (const [i,weight] of weights.entries()) {
    if (!weight) continue;
    const p=octantPlane(i,axis,beta,sharpness);
    for (const k of [0,1,2] as const) result[k]+=p[k]*weight/total;
  }
  return result;
}

export function tensorMesh(eigenvalues: Vec3,sharpness: number,levels=14): Vec3[][] {
  const axis: Vec3=[length(eigenvalues[0]),length(eigenvalues[1]),length(eigenvalues[2])];
  const n=Number.isFinite(sharpness) ? Math.min(16,Math.max(.01,sharpness)) : 1;
  const grid=Array.from({length:levels+1},(_,i)=>Array.from({length:levels+1-i},(_,j)=>
    blendedOctant(axis,[i/levels,j/levels,(levels-i-j)/levels],n)));
  const base: Vec3[][]=[];
  for (let i=0;i<levels;i++) {
    for (let j=0;j<levels-i;j++) {
      base.push([grid[i][j],grid[i+1][j],grid[i][j+1]]);
      if (j<levels-i-1) base.push([grid[i+1][j],grid[i+1][j+1],grid[i][j+1]]);
    }
  }
  return [-1,1].flatMap(a=>[-1,1].flatMap(b=>[-1,1].flatMap(c=>
    base.map(face=>face.map(([x,y,z]): Vec3=>[a*x,b*y,c*z])))));
}

export function tensorCamera(yaw: number,pitch: number,roll: number) {
  const radians=(degrees: number)=>Number.isFinite(degrees) ? degrees*Math.PI/180 : 0;
  const a=radians(yaw), b=radians(pitch), c=radians(roll);
  const cos=Math.cos, sin=Math.sin;
  return ([x,y,z]: Vec3): Vec3 => {
    const horiz=cos(a)*x+sin(a)*z;
    const depth=-sin(a)*x+cos(a)*z;
    const vert=cos(b)*y-sin(b)*depth;
    return [cos(c)*horiz-sin(c)*vert,sin(c)*horiz+cos(c)*vert,sin(b)*y+cos(b)*depth];
  };
}

export function normalizedTensorAxes(eigenvalues: Vec3): Vec3 {
  const [a,b,c]=eigenvalues.map(length);
  const norm=Math.hypot(a,b,c)||1;
  return [a/norm,b/norm,c/norm];
}

export function eigenPairRadial(first: number,second: number) {
  const q=unit(second/Math.max(first,1e-15));
  return .5+q/(1+q*q);
}
