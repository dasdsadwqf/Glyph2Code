import { blendedOctant, tensorCamera } from './general-tensor-3d.ts';
import { projectSurface, type Vec3 } from './tensor.ts';

export type Mandel = [number,number,number,number,number,number];
export type TensorFamily = 'ellipsoid' | 'superquadric' | 'blended';
export type TensorEigenmode = {direction:Mandel; eigenvalue:number; group:'b'|'d'; index:number};
export type UncertainTensor = {
  mean:Mandel;
  covariance:Mandel[];
  family:TensorFamily;
  comparison?:'radial';
  eigenmode?:TensorEigenmode;
  frame:[number,number];
  center:[number,number];
  camera:Vec3;
  light?:Vec3;
  pixelsPerUnit:number;
  uncertainty:number;
  arithmetic?:'magnitude';
  contrast?:number;
  sourceEvidence?:string;
};

const dot = (u:Vec3,v:Vec3) => u[0]*v[0]+u[1]*v[1]+u[2]*v[2];
const cross = (a:Vec3,b:Vec3):Vec3 =>
  [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const mul = (a:Vec3,s:number):Vec3 => [a[0]*s,a[1]*s,a[2]*s];
const plus = (a:Vec3,b:Vec3):Vec3 => [a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const minus = (a:Vec3,b:Vec3):Vec3 => plus(a,mul(b,-1));
const norm = (a:Vec3):Vec3 => mul(a,1/(Math.hypot(...a)||1));
const fromArray = (a:readonly number[]):Vec3 => [a[0],a[1],a[2]];
const eps = 1e-4;

export function diagonalCovariance(entries:Mandel):Mandel[] {
  return entries.map((v,row) => entries.map((_,col)=>row===col?v:0) as Mandel);
}

export function covarianceOffset(s:Mandel,c:readonly Mandel[],arithmetic?:UncertainTensor['arithmetic']) {
  const q=s.reduce((total,si,i)=>total+si*c[i].reduce((part,v,j)=>part+v*s[j],0),0);
  return Math.sqrt(arithmetic==='magnitude' ? Math.abs(q) : Math.max(0,q));
}

export function symmetricSpectrum(matrix:readonly (readonly number[])[]) {
  const n=matrix.length;
  const a=matrix.map(row=>[...row]);
  const basis=matrix.map((row,i)=>row.map((_,j):number=>i===j ? 1 : 0));
  for (let pass=0;pass<n*n*12;pass++) {
    let p=0,q=1;
    for (let i=0;i<n;i++) for (let j=i+1;j<n;j++) {
      if (Math.abs(a[i][j])>Math.abs(a[p][q])) {p=i;q=j;}
    }
    const value=a[p][q];
    if (Math.abs(value)<1e-13) break;
    const theta=.5*Math.atan2(2*value,a[q][q]-a[p][p]);
    const c=Math.cos(theta),s=Math.sin(theta);
    const pp=a[p][p],qq=a[q][q];
    a[p][p]=c*c*pp-2*c*s*value+s*s*qq;
    a[q][q]=s*s*pp+2*c*s*value+c*c*qq;
    a[p][q]=a[q][p]=0;
    for (let k=0;k<n;k++) {
      if (k!==p&&k!==q) {
        const kp=a[k][p],kq=a[k][q];
        a[k][p]=a[p][k]=c*kp-s*kq;
        a[k][q]=a[q][k]=s*kp+c*kq;
      }
      const bp=basis[k][p],bq=basis[k][q];
      basis[k][p]=c*bp-s*bq;
      basis[k][q]=s*bp+c*bq;
    }
  }
  return a.map((row,i)=>({ value:row[i],vector:basis.map(v=>v[i]) })).sort((p,q)=>q.value-p.value);
}

function matrixOf([a,b,c,d,e,f]:Mandel):Vec3[] {
  const [xy,xz,yz]=[d,e,f].map(v=>v*Math.SQRT1_2);
  return [[a,xy,xz],[xy,b,yz],[xz,yz,c]];
}

function quad(u:Vec3,s:Vec3[]) {
  return dot(u,[dot(s[0],u),dot(s[1],u),dot(s[2],u)]);
}

const uv = [[1,1],[.5,1],[.75,.75],[1,.5],[1,0],[.5,.5],[0,1],[0,.5],[.25,.25],[.5,0],[0,0]];
const sphere:Vec3=[1,1,1], cylinder:Vec3=[1,0,0], compromise:Vec3=[.5,.5,.5];
const star:Vec3=[0,4,2], spindle:Vec3=[1,4,3], octahedron:Vec3=[0,2,2], cone:Vec3=[1,2,2];
// Schultz–Kindlmann (2010), Figure 5d. Each row pairs UV vertices with
// the three exponent triples at those vertices and the polar eigenaxis.
const zones: { nodes:number[]; exponents:Vec3[]; pole:0|2 }[] = [
  { nodes:[0,1,2],exponents:[sphere,cylinder,compromise],pole:0 },
  { nodes:[0,2,3],exponents:[sphere,compromise,cylinder],pole:2 },
  { nodes:[1,3,4],exponents:[octahedron,cone,spindle],pole:2 },
  { nodes:[1,4,5],exponents:[octahedron,spindle,star],pole:2 },
  { nodes:[4,5,9],exponents:[spindle,star,cone],pole:2 },
  { nodes:[1,5,6],exponents:[cone,star,spindle],pole:0 },
  { nodes:[5,6,9],exponents:[star,spindle,octahedron],pole:0 },
  { nodes:[6,7,9],exponents:[spindle,cone,octahedron],pole:0 },
  { nodes:[7,8,10],exponents:[cylinder,compromise,sphere],pole:0 },
  { nodes:[8,9,10],exponents:[compromise,cylinder,sphere],pole:2 },
];

function superquadricShape([largest,middle,smallest]:Vec3) {
  const magnitude=Math.max(Math.abs(largest),Math.abs(smallest))||1;
  const u=(1+middle/magnitude)/2;
  const v=1-u+(largest>-smallest ? (1+smallest/magnitude)/2 : (largest/magnitude-1)/2);
  const index=u>.5
    ? u+v>1.5 ? (u<v ? 0 : 1) : (2*u+v>2 ? 2 : u+v>1 ? 3 : 4)
    : u+v>.5 ? (u+v>1 ? 5 : 2*u+v>1 ? 6 : 7) : (u<v ? 8 : 9);
  const {nodes,exponents,pole}=zones[index];
  const [a,b,c]=nodes.map(i=>uv[i]);
  const cross2=(p:number[],q:number[],r:number[]) => (q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
  const weights=[cross2([u,v],b,c),cross2(a,[u,v],c),cross2(a,b,[u,v])].map(n=>n/cross2(a,b,c));
  const [alpha,beta,other]=[0,1,2].map(i=>Math.max(.025,weights.reduce((sum,w,j)=>sum+w*exponents[j][i],0)));
  return {alpha,beta,other,pole};
}

function radialShape(mean:Mandel,family:TensorFamily) {
  const matrix=matrixOf(mean);
  const spectrum=symmetricSpectrum(matrix);
  const values=fromArray(spectrum.map(s=>s.value));
  const basis=spectrum.map(s=>fromArray(s.vector));
  const axes=values.map(v=>Math.max(1e-7,Math.abs(v)));
  const {alpha,beta,other,pole}=superquadricShape(values);
  const equator=pole===0 ? [1,2] : [0,1];
  return (u:Vec3) => {
    const components=fromArray(basis.map((axis,i)=>dot(u,axis)/axes[i]));
    if (family==='ellipsoid') return 1/(Math.hypot(...components)||1);
    if (family==='blended') {
      const ratios=components.map(Math.abs);
      const total=ratios.reduce((a,b)=>a+b,0)||1;
      const p=blendedOctant(fromArray(axes),fromArray(ratios.map(v=>v/total)),1);
      return Math.hypot(...p);
    }
    const [x,y]=equator.map(i=>Math.abs(components[i]));
    const z=Math.abs(components[pole]);
    if (Math.abs(beta-other)<1e-8) {
      const base=(x**(2/alpha)+y**(2/alpha))**(alpha/beta)+z**(2/beta);
      return base>0 ? base**(-beta/2) : 0;
    }
    let low=0,high=1/Math.max(x,y,z,1e-7);
    for (let k=0;k<24;k++) {
      const r=(low+high)/2;
      const a=Math.max(1e-12,1-(r*z)**(2/beta))**(beta/2);
      const b=Math.max(1e-12,1-(r*z)**(2/other))**(other/2);
      if ((r*x/a)**(2/alpha)+(r*y/b)**(2/alpha)>1) high=r;
      else low=r;
    }
    return (low+high)/2;
  };
}

function surfaceGeometry(mean:Mandel,family:TensorFamily) {
  const radius=radialShape(mean,family);
  const shapePoint = (direction:Vec3):Vec3 => mul(direction,radius(direction));
  return (u:Vec3) => {
    const base=shapePoint(u);
    const tangent=norm(cross(u,Math.abs(u[2])>.8 ? [0,1,0] : [0,0,1]));
    const bitangent=cross(u,tangent);
    const derivative = (axis:Vec3) =>
      minus(shapePoint(norm(plus(u,mul(axis,eps)))),shapePoint(norm(minus(u,mul(axis,eps)))));
    const n=norm(cross(derivative(tangent),derivative(bitangent)));
    const normal=dot(n,u)>=0 ? n : mul(n,-1);
    return {base,normal};
  };
}

export function uncertainSurface(mean:Mandel,family:TensorFamily) {
  const surface=surfaceGeometry(mean,family);
  const delta=Math.max(1,Math.hypot(...mean))*eps;
  const plusMinus = mean.map((_,i) => [-1,1].map(side=>
    radialShape(mean.map((v,j)=>i===j ? v+side*delta : v) as Mandel,family)));
  return (u:Vec3) => {
    const {base,normal}=surface(u);
    const sensitivity=plusMinus.map(([lower,upper])=>(upper(u)-lower(u))*dot(u,normal)/(2*delta)) as Mandel;
    return {base,normal,sensitivity};
  };
}

const gridAround=80;
const gridAlong=40;
const directions=Array.from({length:gridAlong+1},(_,i)=>Array.from({length:gridAround},(_,j):Vec3=>{
  const a=Math.PI*i/gridAlong,b=2*Math.PI*j/gridAround;
  return [Math.sin(a)*Math.cos(b),Math.sin(a)*Math.sin(b),Math.cos(a)];
}));
const triangles=Array.from({length:gridAlong},(_,i)=>Array.from({length:gridAround},(_,j)=>{
  const k=(j+1)%gridAround;
  const p=i*gridAround,q=(i+1)*gridAround;
  return [[p+j,q+j,q+k],[p+j,q+k,p+k]];
})).flat(2);
const rays=directions.flat();

export function eigenmodePair(mean:Mandel,direction:Mandel,eigenvalue:number,gain:number):[Mandel,Mandel] {
  const amplitude=Math.max(0,eigenvalue)*Math.max(0,gain)/(Math.hypot(...direction)||1);
  return [
    mean.map((v,i)=>v+amplitude*direction[i]) as Mandel,
    mean.map((v,i)=>v-amplitude*direction[i]) as Mandel,
  ];
}

export function eigenmodeMesh(data:UncertainTensor,mode:TensorEigenmode,sampling:'sphere'|'tensor-adaptive'='sphere') {
  if (sampling!=='sphere'&&sampling!=='tensor-adaptive') throw Error('Unknown tensor sampling rule');
  const view=tensorCamera(...data.camera);
  const light=norm(data.light??[.35,.66,.67]);
  const [cx,cy]=data.center;
  const scale=data.pixelsPerUnit;
  const sheets=eigenmodePair(data.mean,mode.direction,mode.eigenvalue,data.uncertainty).map(mean=>{
    const surface=surfaceGeometry(mean,data.family);
    let samples=rays;
    if (sampling==='tensor-adaptive') {
      const spectrum=symmetricSpectrum(matrixOf(mean));
      const axes=spectrum.map(s=>Math.max(1e-7,Math.abs(s.value)));
      samples=rays.map(u=>norm(fromArray([0,1,2].map(i=>spectrum.reduce((sum,s,j)=>sum+s.vector[i]*axes[j]*u[j],0)))));
    }
    return samples.map(direction=>{
      const {base,normal}=surface(direction);
      const [x,y,z]=view(base);
      const diffuse=Math.max(0,dot(view(normal),light));
      return [cx+x*scale,cy-y*scale,z,diffuse] as const;
    });
  });
  return {sheets,triangles};
}

export function radialComparison(mean:Mandel) {
  const spectrum=symmetricSpectrum(matrixOf(mean));
  return (u:Vec3) => spectrum.reduce((sum,axis)=>
    sum+Math.abs(axis.value)*dot(u,fromArray(axis.vector))**2,0);
}

function directionalTerms([x,y,z]:Vec3):Mandel {
  return [x*x,y*y,z*z,Math.SQRT2*x*y,Math.SQRT2*x*z,Math.SQRT2*y*z];
}

type TensorVertex = {base:Vec3; outer:Vec3; inner?:Vec3; normal:Vec3; sensitivity:Mandel};

export function uncertainVertices(data:UncertainTensor):TensorVertex[] {
  if (data.comparison==='radial') {
    const radial=radialComparison(data.mean);
    return rays.map(dir=>{
      const radius=radial(dir);
      const sensitivity=directionalTerms(dir);
      const distance=Math.max(0,data.uncertainty)*covarianceOffset(sensitivity,data.covariance,data.arithmetic);
      return {base:mul(dir,radius),outer:mul(dir,radius+distance),normal:dir,sensitivity,
        inner:mul(dir,Math.max(0,radius-distance))};
    });
  }
  const surface=uncertainSurface(data.mean,data.family);
  return rays.map(dir=>{
    const {base,normal,sensitivity}=surface(dir);
    const distance=Math.max(0,data.uncertainty)*covarianceOffset(sensitivity,data.covariance,data.arithmetic);
    return {base,outer:plus(base,mul(normal,distance)),normal,sensitivity};
  });
}

function material(tone:Vec3,shade:number,contrast:number) {
  const diffuse=(shade-49)/144;
  const factor=.57+.43*diffuse;
  const specular=75*Math.max(0,diffuse)**(10*contrast);
  return `rgb(${tone.map(c=>Math.round(Math.max(0,Math.min(255,c*factor+specular)))).join(',')})`;
}

export function uncertainLayers(data:UncertainTensor) {
  const view=tensorCamera(...data.camera);
  const light=norm(data.light??[.48,.62,.72]);
  const vertices=uncertainVertices(data);
  const project=(point:Vec3)=>mul(view(point),data.pixelsPerUnit/44);
  const s=matrixOf(data.mean);
  const shellVisible=data.uncertainty>0 && data.covariance.some(row=>row.some(v=>Math.abs(v)>1e-12));
  if (data.comparison==='radial') {
    const layer=(kind:'base'|'outer'|'inner',tone:Vec3,opacity:number) => ({
      opacity, polygons:projectSurface(triangles.map(indices=>indices.map(i=>vertices[i][kind]??[0,0,0])),project,light)
        .map(p=>({...p,fill:material(tone,p.shade,data.contrast??1)})),
    });
    return [layer('outer',[172,176,213],.53),layer('base',[168,201,167],.62),layer('inner',[191,125,93],.64)];
  }
  const mean=triangles.flatMap(indices=>{
    const face=indices.map(i=>vertices[i].base);
    const value=quad(norm(indices.map(i=>rays[i]).reduce(plus,[0,0,0] as Vec3)),s);
    return projectSurface([face],project,light).map(p=>({
      ...p,fill:material(value>=0 ? [237,118,82] : [68,112,182],p.shade,data.contrast??1),
    }));
  }).sort((a,b)=>a.depth-b.depth);
  const outer=shellVisible ? projectSurface(triangles.map(indices=>indices.map(i=>vertices[i].outer)),project,light)
    .map(p=>({...p,fill:material([202,206,208],p.shade,data.contrast??1)})) : [];
  return [{opacity:1,polygons:mean},{opacity:.36,polygons:outer}];
}
