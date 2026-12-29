import {tensorCamera} from '../_shared/general-tensor-3d.ts';
import {frontSurface,type RasterVertex} from '../_shared/surface-raster.ts';
import type {Vec3} from '../_shared/tensor.ts';

type Point=readonly [number,number];
type Layout={frame:Point;center:Point;axisPixels:Point;camera:Vec3;inverseCameraDistance:number;fitProjection?:boolean};
type CoefficientRecord={order:number;coefficients:readonly number[]};
export type LodSphericalHarmonicInput={layout:Layout}&(
  {inputKind:'record';record:CoefficientRecord}|
  {inputKind:'display-proxy';record:null;display:CoefficientRecord}
);

const maximumOrder=12;
const spanCount=(order:number)=>(order+1)*(order+2)/2;
const orderIsValid=(order:number)=>Number.isInteger(order)&&order>=0&&order<=maximumOrder&&order%2===0;
const factorial=[1];
for (let n=1;n<=maximumOrder*2;n++) factorial.push(factorial[n-1]!*n);
const modes=Array.from({length:maximumOrder/2+1},(_,i)=>i*2).flatMap(l=>
  Array.from({length:l*2+1},(_,i)=>{
    const m=i-l,a=Math.abs(m);
    const scale=Math.sqrt((2*l+1)*factorial[l-a]!/(4*Math.PI*factorial[l+a]!))*(a?Math.SQRT2:1);
    return {l,m,a,scale};
  }));

// Even real basis as ordered by the author's GLSL: cosine for m<0, sine for m>0.
export function lodSphericalHarmonicBasis(polar:number,azimuth:number,order:number) {
  if (!orderIsValid(order)||!Number.isFinite(polar)||!Number.isFinite(azimuth)) throw new Error('Invalid spherical harmonic angle or order');
  const z=Math.cos(polar),root=Math.sin(polar);
  const p=Array.from({length:order+1},()=>new Float64Array(order+1));
  p[0]![0]=1;
  for (let m=0;m<=order;m++) {
    if (m) p[m]![m]=-(2*m-1)*root*p[m-1]![m-1]!;
    if (m<order) p[m+1]![m]=(2*m+1)*z*p[m]![m]!;
    for (let l=m+2;l<=order;l++) p[l]![m]=((2*l-1)*z*p[l-1]![m]!-(l+m-1)*p[l-2]![m]!)/(l-m);
  }
  return modes.slice(0,spanCount(order)).map(({l,m,a,scale})=>p[l]![a]!*scale*(m<0?
    (a%2?-1:1)*Math.cos(a*azimuth):m>0?Math.sin(a*azimuth):1));
}

const azimuthSteps=120,polarSteps=60;
function sampleMesh() {
  const nodes=Array.from({length:polarSteps+1},(_,i)=>Array.from({length:azimuthSteps},(_,j)=>{
    const u=i*Math.PI/polarSteps,v=j*2*Math.PI/azimuthSteps;
    const world:Vec3=[Math.sin(u)*Math.cos(v),Math.cos(u),Math.sin(u)*Math.sin(v)];
    return {world,basis:lodSphericalHarmonicBasis(u,-v,maximumOrder)};
  })).flat();
  const faces=Array.from({length:polarSteps},(_,i)=>Array.from({length:azimuthSteps},(_,j)=>{
    const n=(j+1)%azimuthSteps,a=i*azimuthSteps,b=(i+1)*azimuthSteps;
    return [[a+j,b+j,b+n],[a+j,b+n,a+n]];
  })).flat(2);
  return {nodes,faces};
}
let mesh:ReturnType<typeof sampleMesh>|undefined;

const finiteVector=(v:readonly number[],n:number)=>Array.isArray(v)&&v.length===n&&v.every(Number.isFinite);
const sub=(a:Vec3,b:Vec3):Vec3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a:Vec3,s:number):Vec3=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a:Vec3,b:Vec3)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a:Vec3,b:Vec3):Vec3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=(a:Vec3)=>mul(a,1/(Math.hypot(...a)||1));
const srgb=(v:number)=>v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055;
const linear=(v:number)=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;

// Directional albedo and dielectric light are adapted from the paper's shading_model.glsl.
// https://github.com/cg-tuwien/FastRenderingOfParametricObjects/blob/d8621672f1510fa877d3fc1618618e666dd46f0e/shader_includes/shading_model.glsl
function illumination(direction:Vec3,normal:Vec3,view:Vec3,key:Vec3) {
  const ni=dot(normal,key),no=dot(normal,view);
  let direct=0,specular=0;
  if (ni>0&&no>0) {
    const ih2=(dot(key,view)+1)/2,ih=Math.sqrt(Math.max(0,ih2));
    const roughness4=.45**4,complement=1-roughness4;
    const d=ih2-(ni+no)**2*.25*complement;
    const distribution=roughness4*ih2/(Math.PI*d*d);
    const visibility=1/((ni+Math.sqrt(roughness4+complement*ni*ni))*(no+Math.sqrt(roughness4+complement*no*no)));
    const fresnel=.04+.96*(1-ih)**5;
    direct=(1-fresnel)*ni/Math.PI;
    specular=fresnel*visibility*distribution*ni;
  }
  const rgb=[direction[0],direction[2],direction[1]].map(x=>4*(linear(Math.abs(x))*(.04+direct)+specular));
  const peak=Math.max(1,...rgb),scale=(1-.02*Math.log2(peak))/peak;
  return rgb.map(x=>255*srgb(Math.max(0,Math.min(1,x*scale))));
}

export function lodSphericalHarmonicPixels(data:LodSphericalHarmonicInput) {
  const {frame:[width,height],center,axisPixels,camera,inverseCameraDistance}=data.layout;
  const fitProjection=data.inputKind==='record'&&data.layout.fitProjection;
  const record=data.inputKind==='record'?data.record:data.display;
  const {order,coefficients}=record;
  if (!orderIsValid(order)||!finiteVector(coefficients,spanCount(order))) throw new Error('Enter finite coefficients matching the even spherical harmonic order');
  if (![width,height].every(v=>Number.isSafeInteger(v)&&v>0)||width*height>400_000||!finiteVector(center,2)||
    !finiteVector(axisPixels,2)||axisPixels.some(x=>x<=0)||!finiteVector(camera,3)||
    !Number.isFinite(inverseCameraDistance)||inverseCameraDistance<0) throw new Error('Invalid view zoom or camera parameters');
  const pixels=new Uint8ClampedArray(width*height*4).fill(255);
  const result={width,height,pixels,order,visiblePixels:0,inputKind:data.inputKind};
  if (!coefficients.some(x=>x!==0)) return result;

  const {nodes,faces}=mesh??=sampleMesh();
  const view=tensorCamera(...camera);
  // With an even-only basis, a negative radius still reaches the opposing directional sample.
  const worldPoints=nodes.map(({world,basis})=>mul(world,Math.abs(coefficients.reduce((acc,v,i)=>acc+v*basis[i]!,0))));
  const normals=nodes.map(()=>[0,0,0] as [number,number,number]);
  for (const [i,j,k] of faces) {
    const a=worldPoints[i]!,b=worldPoints[j]!,c=worldPoints[k]!;
    const n=cross(sub(b,a),sub(c,a)),orientation=dot(n,a)<0?-1:1;
    for (const index of [i,j,k]) for (let axis=0;axis<3;axis++) normals[index]![axis]!+=n[axis]!*orientation;
  }
  // This directional sign matches the printed views. The paper camera and light pose are unknown.
  const key=view(unit([1.23,7.89,4.56]));
  const viewPoints=worldPoints.map(view);
  const maximumDepth=fitProjection?viewPoints.reduce((depth,p)=>Math.max(depth,p[2]),0):0;
  const perspective=maximumDepth>0?Math.min(inverseCameraDistance,.75/maximumDepth):inverseCameraDistance;
  const projected=viewPoints.map(([x,y,z])=>{
    const denominator=1-z*perspective;
    if (!(denominator>0)||![x,y,z].every(Number.isFinite)) throw new Error('Spherical harmonic surface exceeds finite projection range');
    return {x:axisPixels[0]*x/denominator,y:-axisPixels[1]*y/denominator,z,denominator};
  });
  let scale=1;
  if (fitProjection) {
    const padding=4;
    if (Math.min(center[0],width-center[0],center[1],height-center[1])<=padding) {
      throw new Error('Keep a margin around the projected viewport center');
    }
    for (const {x,y} of projected) {
      const availableX=(x>=0?width-center[0]:center[0])-padding;
      const availableY=(y>=0?height-center[1]:center[1])-padding;
      if (x!==0) scale=Math.min(scale,availableX/Math.abs(x));
      if (y!==0) scale=Math.min(scale,availableY/Math.abs(y));
    }
  }
  const channels=projected.map(({x:dx,y:dy,z,denominator},i)=>{
    const [x,y]=viewPoints[i]!;
    const ray=perspective?unit([-x*perspective,-y*perspective,denominator]):[0,0,1] as const;
    let n=view(unit(normals[i]!));
    if (dot(n,ray)<0) n=mul(n,-1);
    const color=illumination(nodes[i]!.world,n,ray,key);
    return {xy:[center[0]+dx*scale,center[1]+dy*scale] as Point,z,color};
  });
  const rg:RasterVertex[]=channels.map(p=>[...p.xy,p.z,p.color[0]!,p.color[1]!]);
  const blue:RasterVertex[]=channels.map(p=>[...p.xy,p.z,p.color[2]!]);
  const first=frontSurface(rg,faces,width,height);
  const last=frontSurface(blue,faces,width,height);
  for (let i=0;i<first.depth.length;i++) if (Number.isFinite(first.depth[i]!)) {
    pixels[4*i]=first.brightness[i]!;
    pixels[4*i+1]=first.field[i]!;
    pixels[4*i+2]=last.brightness[i]!;
    result.visiblePixels++;
  }
  return result;
}
