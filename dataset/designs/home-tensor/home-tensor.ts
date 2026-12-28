import { projectSurface, surface, type Vec3 } from '../_shared/tensor.ts';
import { tensorCamera } from '../_shared/general-tensor-3d.ts';
import type { HomePolynomial } from './home-polynomial.ts';

type Point = [number,number];
type Representation = 'polar' | 'home';
type Frame = { frame:Point; center:Point; scale:number; representation:Representation };
type SolidFrame = Omit<Frame,'representation'> & { camera:Vec3;representation:Representation|'algebraic' };
export type HomeBingham = SolidFrame & { kind:'bingham'; spread:Point };
export type HomeCrossing = Frame & {
  kind:'crossing'; angle:number; axis:number; turn:number; contrast:number; guide:number;
  coefficients:[number,number,number,number,number,number,number];
};
type HomeCurve = Frame & { kind:'curve'; family:'matrix' | 'quartic'; value:number; spokes:boolean };
export type HomeTensor = HomeBingham | HomeCurve | HomeCrossing | HomePolynomial;
type Term = { power:Vec3; weight:number };

export function tensorPoint(terms:readonly Term[],v:Vec3,degree:number,mode:Representation|'algebraic'):Vec3 {
  if (mode!=='home') {
    const form=terms.reduce((sum,{power:[a,b,c],weight})=>sum+weight*v[0]**a*v[1]**b*v[2]**c,0);
    const radial=mode==='algebraic' ? Math.max(1e-12,form)**(-1/degree) : form;
    return [v[0]*radial,v[1]*radial,v[2]*radial];
  }
  const h:[number,number,number]=[0,0,0];
  for (const {power:[a,b,c],weight} of terms) {
    const [x,y,z]=v;
    if (a) h[0]+=weight*a/degree*x**(a-1)*y**b*z**c;
    if (b) h[1]+=weight*b/degree*x**a*y**(b-1)*z**c;
    if (c) h[2]+=weight*c/degree*x**a*y**b*z**(c-1);
  }
  return h;
}

const evenPowers:Vec3[]=[];
for (let i=0;i<=6;i+=2) for (let j=0;j<=6-i;j+=2) evenPowers.push([i,j,6-i-j]);
const factorial=[1,1,2,6,24,120,720];
const multinomial=evenPowers.map(([a,b,c])=>720/(factorial[a]*factorial[b]*factorial[c]));
const quadrature=Array.from({length:320},(_,i)=>{
  const x=(i+.5)/320;
  const az=i*Math.PI*(3-Math.sqrt(5));
  const y=Math.sqrt(1-x*x)*Math.cos(az),z=Math.sqrt(1-x*x)*Math.sin(az);
  return {y2:y*y,z2:z*z,values:evenPowers.map(([a,b,c])=>x**a*y**b*z**c)};
});

export function binghamTerms([second,third]:Point):Term[] {
  const total=evenPowers.map(()=>0);
  for (const {y2,z2,values} of quadrature) {
    const density=Math.exp(Math.max(-80,Math.min(0,second))*y2+Math.max(-80,Math.min(0,third))*z2);
    for (const [i,value] of values.entries()) total[i]+=value*density;
  }
  const divisor=total[total.length-1]||1;
  return evenPowers.map((power,i)=>({power,weight:total[i]*multinomial[i]/divisor}));
}

export function homeCurvePoint(family:HomeCurve['family'],value:number,mode:Representation,theta:number):Point {
  const c=Math.cos(theta),s=Math.sin(theta);
  if (family==='matrix') {
    const radial=value*c*c+s*s;
    return mode==='home' ? [value*c,s] : [radial*c,radial*s];
  }
  const radial=(1+value*Math.cos(4*theta))/(1+value);
  const tangent=-value*Math.sin(4*theta)/(1+value);
  return mode==='home' ? [radial*c-tangent*s,radial*s+tangent*c] : [radial*c,radial*s];
}

export function crossingDirections(data:HomeCrossing):[Point,Point] {
  const a=(data.axis+data.turn)*Math.PI/180,b=(data.axis+data.angle+data.turn)*Math.PI/180;
  return [[Math.cos(a),Math.sin(a)],[Math.cos(b),Math.sin(b)]];
}

export function crossingPoint(data:HomeCrossing,theta:number):Point {
  let radial=data.coefficients[0], derivative=0;
  for (let k=1;k<=3;k++) {
    const phase=2*k*theta;
    const a=data.coefficients[2*k-1]*data.contrast, b=data.coefficients[2*k]*data.contrast;
    radial+=a*Math.cos(phase)+b*Math.sin(phase);
    derivative+=2*k*(-a*Math.sin(phase)+b*Math.cos(phase));
  }
  const angle=theta+data.turn*Math.PI/180;
  const t=data.representation==='home' ? derivative/6 : 0;
  return [data.scale*(radial*Math.cos(angle)-t*Math.sin(angle)),
          data.scale*(radial*Math.sin(angle)+t*Math.cos(angle))];
}

export function crossingFaces(data:HomeCrossing) {
  const steps=156;
  const [a,b]=crossingDirections(data);
  const curve=Array.from({length:steps+1},(_,i)=>crossingPoint(data,i*2*Math.PI/steps));
  return curve.slice(1).map((p,i)=>{
    const q=curve[i];
    const heading=Math.atan2(p[1]+q[1],p[0]+q[0]);
    const x=Math.cos(heading),y=Math.sin(heading);
    const first=Math.abs(x*a[0]+y*a[1])**6,second=Math.abs(x*b[0]+y*b[1])**6;
    return { points:`0,0 ${q.join(',')} ${p.join(',')}`, weight:first/Math.max(.0001,first+second) };
  });
}

const template=surface(1,1);
export function homeMesh(data:HomeBingham) {
  const project=tensorCamera(...data.camera);
  const scale=data.scale/44;
  const camera=(v:Vec3):Vec3=>project([v[0]*scale,v[1]*scale,v[2]*scale]);
  const terms=binghamTerms(data.spread);
  return projectSurface(template.map(face=>face.map(v=>tensorPoint(terms,v,6,data.representation))),
                        camera,[-.26,.41,.873]);
}

export function homeBinghamViewport(mesh: ReturnType<typeof homeMesh>, center: Point, frame: Point) {
  // Leave room for the half-stroke and the visible tail of the 0.42-unit blur.
  const pad = 2;
  let left = 0, top = 0, right = frame[0], bottom = frame[1];
  for (const face of mesh) for (const point of face.points.split(' ')) {
    const [x, y] = point.split(',').map(Number);
    left = Math.min(left, Math.floor(center[0] + x - pad));
    top = Math.min(top, Math.floor(center[1] + y - pad));
    right = Math.max(right, Math.ceil(center[0] + x + pad));
    bottom = Math.max(bottom, Math.ceil(center[1] + y + pad));
  }
  return [left, top, right - left, bottom - top];
}

export function homePaint(shade:number) {
  const t=Math.max(0,Math.min(1,(shade-49)/144));
  const grey=Math.round(80+170*(.62*t+.38*t**8));
  return `rgb(${grey},${grey},${grey})`;
}

export function crossingPaint(tone:number,mode:Representation) {
  const orange=mode==='home' ? [237,132,58] : [190,39,54];
  const green=mode==='home' ? [93,228,58] : [27,173,57];
  return 'rgb('+orange.map((v,i)=>Math.round(v*tone+green[i]*(1-tone))).join(',')+')';
}
