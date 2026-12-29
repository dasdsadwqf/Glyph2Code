import {validateSplatReferencePublication,type SplatReferencePublication} from './splat-reference-publication.ts';
import { tensorCamera } from '../_shared/general-tensor-3d.ts';
import { symmetricSpectrum } from '../_shared/uncertain-tensor.ts';
import type { Vec3 } from '../_shared/tensor.ts';

type Point=readonly [number,number];
type Matrix3=readonly [Vec3,Vec3,Vec3];
type Stage='reference'|'advected'|'tangential';
type Axis={from:Point;to:Point;control?:Point;width:number;ink:string};
type Label={text:string;at:Point;size:number;ink:string};
type Ellipse={rx:number;ry:number;angle:number;fill:string;stroke:string;width:number};

type Display={
  frame:Point;
  center:Point;
  body:Ellipse;
  axes:readonly Axis[];
  labels:readonly Label[];
  plane?:{vertices:readonly Point[];fill:string};
  publication?: SplatReferencePublication;
};
type RecordData={gradient:Matrix3|null;tangentBasis:readonly [Vec3,Vec3]|null};
type Options={pixelsPerUnit:number;camera:Vec3;fitTangentPlane?:boolean};

export type SplatDeformationInput =
  | {inputKind:'display-proxy';stage:Stage;sourceKey:string;record:null;display:Display}
  | {inputKind:'record';stage:Stage;record:RecordData|null;options:Options};

const near=1e-9;
const tuple=(p:readonly number[],n:number)=>Array.isArray(p)&&p.length===n&&p.every(Number.isFinite);
const hex=(value:string)=>/^#[0-9a-f]{6}$/i.test(value);
const identity:Matrix3=[[1,0,0],[0,1,0],[0,0,1]];
const dot=(u:readonly number[],v:readonly number[])=>u.reduce((s,x,i)=>s+x*v[i],0);
const times=(v:Vec3,s:number):Vec3=>[v[0]*s,v[1]*s,v[2]*s];
const multiply=(f:readonly Vec3[],v:Vec3):Vec3=>[dot(f[0],v),dot(f[1],v),dot(f[2],v)];
const cross=(a:Vec3,b:Vec3):Vec3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

function gram(rows:readonly (readonly number[])[]) {
  const values=rows.map(a=>rows.map(b=>dot(a,b)));
  if (!values.flat().every(Number.isFinite)) throw new Error('Cauchy–Green tensor out of range.');
  return values;
}

function spectrum(matrix:readonly (readonly number[])[]) {
  const scale=Math.max(...matrix.flat().map(Math.abs))||1;
  return symmetricSpectrum(matrix.map(v=>v.map(x=>x/scale))).map(({value,vector})=>({
    value:Math.max(0,value)*scale,vector,
  }));
}

function readDisplay(d:Display) {
  const b=d.body;
  if (!tuple(d.frame,2)||d.frame.some(x=>x<=0)||!tuple(d.center,2)||
    ![b.rx,b.ry,b.angle,b.width].every(Number.isFinite)||b.rx<0||b.ry<0||b.width<0||!hex(b.fill)||!hex(b.stroke)||
    d.axes.some(a=>!tuple(a.from,2)||!tuple(a.to,2)||a.control&&!tuple(a.control,2)||
      !Number.isFinite(a.width)||a.width<0||!hex(a.ink))||
    d.labels.some(l=>!tuple(l.at,2)||!Number.isFinite(l.size)||l.size<=0||typeof l.text!=='string'||!hex(l.ink))||
    d.plane&&(!hex(d.plane.fill)||d.plane.vertices.length<3||!d.plane.vertices.every(p=>tuple(p,2)))) {
    throw new Error('Invalid source disc or axis settings.');
  }
  return d;
}

function recordDisplay(input:Extract<SplatDeformationInput,{inputKind:'record'}>) {
  const {stage,record,options}=input;
  const {pixelsPerUnit,camera}=options;
  if (!Number.isFinite(pixelsPerUnit)||pixelsPerUnit<=0||!tuple(camera,3)) throw new Error('Provide finite camera parameters and a positive image scale.');
  const empty={ frame:[140,140] as Point, center:[70,70] as Point, body:null,
    axes:[] as readonly Axis[], labels:[] as readonly Label[], plane:undefined,science:null,state:'unknown' as const };
  if (record===null) return empty;
  const {gradient,tangentBasis}=record;
  if (gradient!==null && (!Array.isArray(gradient)||gradient.length!==3||!gradient.every(v=>tuple(v,3)))) {
    throw new Error('Deformation gradient must be a finite 3×3 matrix.');
  }
  if (tangentBasis!==null) {
    const [a,b]=tangentBasis;
    if (tangentBasis.length!==2||!tuple(a,3)||!tuple(b,3)||
      Math.abs(Math.hypot(...a)-1)>near||Math.abs(Math.hypot(...b)-1)>near||Math.abs(dot(a,b))>near) {
      throw new Error('Tangent plane requires two orthogonal unit vectors.');
    }
  }
  if (stage!=='reference'&&gradient===null||stage==='tangential'&&tangentBasis===null) return empty;
  const f=stage==='reference'?identity:gradient!;
  const cols=identity.map(e=>multiply(f,e));
  const cauchyGreen=gram(cols);
  const tangent=tangentBasis===null?null:gram(tangentBasis.map(v=>multiply(f,v)));
  const normal=tangentBasis===null?null:Math.hypot(...multiply(f,cross(...tangentBasis)))**2;
  if (normal!==null&&!Number.isFinite(normal)) throw new Error('Normal deformation exceeds the representable range.');
  const eigenvalues=spectrum(stage==='tangential'?tangent!:cauchyGreen);
  const axesWorld=stage==='reference'?identity:stage==='advected' ?
    eigenvalues.map(e=>multiply(f,e.vector as unknown as Vec3)):
    eigenvalues.map(e=>{
      const [a,b]=tangentBasis!;
      const [u,v]=e.vector;
      return times([u*a[0]+v*b[0],u*a[1]+v*b[1],u*a[2]+v*b[2]],Math.sqrt(e.value));
    });
  const view=tensorCamera(camera[0]%360,camera[1]%360,camera[2]%360);
  const screen=(v:Vec3):Point=>{
    const [x,y]=view(times(v,pixelsPerUnit));
    return [x,-y];
  };
  const projected=axesWorld.map(screen);
  const shape=spectrum(gram([projected.map(p=>p[0]),projected.map(p=>p[1])]));
  const rx=Math.sqrt(shape[0].value),ry=Math.sqrt(shape[1].value);
  const angle=Math.atan2(shape[0].vector[1],shape[0].vector[0])*180/Math.PI;
  const planeAxes=stage==='tangential'?tangentBasis!.map(screen):null;
  const planeScale=1.35*rx/pixelsPerUnit;
  const planeRadius=options.fitTangentPlane&&planeAxes?planeScale*Math.max(
    Math.abs(planeAxes[0][0])+Math.abs(planeAxes[1][0]),
    Math.abs(planeAxes[0][1])+Math.abs(planeAxes[1][1])):0;
  const extent=Math.max(140,Math.ceil(3.1*rx+26),Math.ceil(2*(planeRadius+4)));
  const center:Point=[extent/2,extent/2];
  const point=(x:number,y:number):Point=>[center[0]+x,center[1]+y];
  const axes:Axis[]=projected.map(([x,y])=>({from:point(-x,-y),to:point(x,y),width:1,ink:'#9e7309'}));
  const labels=projected.flatMap(([x,y],i)=>Math.hypot(x,y)>8 ?
    [{text:'λ'+'₁₂₃'[i],at:point(.53*x,.53*y),size:10,ink:'#493307'}]:[]);
  const plane=planeAxes?{
    vertices:([-1,1] as const).flatMap((s,i)=>{
      const [a,b]=planeAxes;
      return (i===0?[-1,1]:[1,-1]).map(t=>point(planeScale*(s*a[0]+t*b[0]),planeScale*(s*a[1]+t*b[1])));
    }),
    fill:'#c4c4c4',
  }:undefined;
  const body={rx,ry,angle,fill:'#ffdc40',stroke:'#a8801b',width:1.05};
  return {frame:[extent,extent] as Point,center,body,axes,labels,plane,
    science:{cauchyGreen,tangential:tangent,normal,eigenvalues:eigenvalues.map(e=>e.value)},
    state:rx===0?'zero' as const:'ready' as const};
}

export function splatDeformationGeometry(input:SplatDeformationInput) {
  if (!['reference','advected','tangential'].includes(input.stage)) throw new Error('Unknown deformation stage.');
  if (input.inputKind==='record') return recordDisplay(input);
  if (input.record!==null||!input.sourceKey) throw new Error('Leave original flow records empty for the published illustration.');
  const display=readDisplay(input.display);
  if(display.publication){
    if(input.stage!=='reference') throw new Error('Published reference sphere requires the undeformed stage.');
    validateSplatReferencePublication(display.publication,display.frame);
  }
  return {...display,science:null,state:'ready' as const};
}
