import { surface, type Vec3 } from '../_shared/tensor.ts';
import { tensorCamera } from '../_shared/general-tensor-3d.ts';
import { tensorPoint } from './home-tensor.ts';
import { frontSurface, type RasterVertex } from '../_shared/surface-raster.ts';

export type TensorTerm = { power:Vec3; weight:number };
export interface HomePolynomial {
  kind:'polynomial'; frame:[number,number]; center:[number,number]; scale:number;
  camera:Vec3; degree:number; representation:'home'|'polar'|'algebraic'; terms:TensorTerm[];
  coloring:'direction'|'peaks'|'solid'; modulateSharpness:boolean; smoothing:number;
  material:{ambient:number;diffuse:number;specular:number;shine:number}; light:Vec3;
  solidColor?:Vec3; clipNegative?:boolean; showBackfaces?:boolean;
  /** Split nonplanar sampled quads before culling; opt-in to preserve old fits. */
  triangleVisibility?:boolean;
  /** New faithful §4 partition; omitted retains historical radius-based fits. */
  peakField?:'homogeneous';
  /** Physical XYZ axes relative to the local tensor coefficient basis; camera is local. */
  tensorBasis?:Vec3;
  reference?:[number,number,number,number]; atlasSize?:[number,number];
  referenceAsset?:string; inputKind?:'display-estimate'|'tensor-data';
}
const dot=(a:Vec3,b:Vec3)=>a.reduce((s,x,i)=>s+x*b[i],0);
const subtract=(a:Vec3,b:Vec3):Vec3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=(a:Vec3,b:Vec3):Vec3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=(v:Vec3):Vec3=>{const n=Math.hypot(...v)||1;return [v[0]/n,v[1]/n,v[2]/n];};
const rgb=(v:Vec3)=>v.map(x=>Math.abs(x)) as [number,number,number];

function derivative(terms:readonly TensorTerm[],v:Vec3,axes:number[]) {
  return terms.reduce((sum,t)=>{
    const powers=[...t.power];let c=t.weight;
    for(const axis of axes){c*=powers[axis];if(!c)return sum;powers[axis]--;}
    return sum+c*powers.reduce((p,e,i)=>p*v[i]**e,1);
  },0);
}
export const polynomialValue=(terms:readonly TensorTerm[],v:Vec3)=>derivative(terms,v,[]);
export const polynomialGradient=(terms:readonly TensorTerm[],v:Vec3):Vec3=>[0,1,2].map(i=>derivative(terms,v,[i])) as [number,number,number];

/** Equations 11–13: largest tangent eigenvalue of the spherical Hessian. */
export function polynomialSharpness(terms:readonly TensorTerm[],degree:number,v:Vec3) {
  const f=polynomialValue(terms,v),denominator=degree*f;
  if(denominator<=1e-14)return 0;
  const first=unit(cross(v,Math.abs(v[2])<.9?[0,0,1]:[0,1,0]));
  const second=cross(v,first);
  const h=[0,1,2].map(i=>[0,1,2].map(j=>derivative(terms,v,[i,j])));
  const bilinear=(a:Vec3,b:Vec3)=>a.reduce((s,x,i)=>s+x*h[i].reduce((t,y,j)=>t+y*b[j],0),0);
  const a=bilinear(first,first)-denominator,b=bilinear(first,second),c=bilinear(second,second)-denominator;
  const largest=(a+c+Math.hypot(a-c,2*b))/2;
  return Math.max(0,Math.min(1,-largest/denominator));
}

// Share the established sphere sampler; do not store a fitted source outline.
const directions:Vec3[]=[],lookup=new Map<string,number>(),neighbors:Set<number>[]=[];
const faces=surface(1,1).map(face=>face.map(v=>{
  const key=v.map(x=>Math.abs(x)<1e-9?'0':x.toFixed(9)).join(',');
  let index=lookup.get(key);
  if(index===undefined){index=directions.length;lookup.set(key,index);directions.push(v);neighbors.push(new Set());}
  return index;
}));
for(const face of faces) for(let i=0;i<face.length;i++){
  const a=face[i],b=face[(i+1)%face.length];neighbors[a].add(b);neighbors[b].add(a);
}

export function polynomialGeometry(data:HomePolynomial) {
  const points=directions.map(v=>data.clipNegative&&data.representation==='polar'&&polynomialValue(data.terms,v)<0
    ? [0,0,0] as Vec3 : tensorPoint(data.terms,v,data.degree,data.representation));
  const radii=points.map(v=>Math.hypot(...v));
  const field=data.peakField==='homogeneous'?directions.map(v=>polynomialValue(data.terms,v)):radii;
  const peaks=directions.map((_,i)=>{
    let p=i;
    for(let step=0;step<directions.length;step++){
      let next=p;
      for(const n of neighbors[p])if(field[n]>field[next]+1e-12)next=n;
      if(next===p)break;p=next;
    }
    return p;
  });
  const sharpness=peaks.map(p=>polynomialSharpness(data.terms,data.degree,directions[p]));
  const physical=tensorCamera(...(data.tensorBasis??[0,0,0]));
  let colors:Vec3[]=points.map((v,i)=>{
    if(data.coloring==='solid')return data.solidColor??[.7,.7,.7];
    // Conventional direction coloring uses the vector to the deformed glyph center (§4.1).
    const peakVector=data.peakField==='homogeneous'?directions[peaks[i]]:points[peaks[i]];
    const c=rgb(unit(physical(data.coloring==='direction'?v:peakVector)));
    if(!data.modulateSharpness)return c;
    const max=Math.max(...c);return c.map(x=>max-(max-x)*sharpness[i]) as [number,number,number];
  });
  for(let pass=0;pass<Math.min(16,Math.max(0,Math.floor(data.smoothing)));pass++){
    const previous=colors;
    colors=previous.map((c,i)=>[0,1,2].map(k=>(c[k]+[...neighbors[i]].reduce((s,n)=>s+previous[n][k],0))/(neighbors[i].size+1)) as [number,number,number]);
  }
  const project=tensorCamera(...data.camera);
  const vertices=points.map(p=>project(p).map((v,i)=>v*data.scale*(i===1?-1:1)) as [number,number,number]);
  const light=unit(data.light),half=unit([light[0],light[1],light[2]+1]);
  const painted=faces.flatMap(face=>{
    const view=face.map(i=>vertices[i]),normal=unit(cross(subtract(view[1],view[0]),subtract(view[2],view[0])));
    // Sphere faces wind inward; the screen Y inversion reverses that winding.
    const outward:Vec3=[normal[0],-normal[1],normal[2]];
    const front=outward[2]>1e-10;
    if(!front&&!data.showBackfaces)return [];
    const base=[0,1,2].map(k=>face.reduce((s,i)=>s+colors[i][k],0)/face.length);
    const m=data.material,shade=m.ambient+m.diffuse*Math.max(0,dot(outward,light));
    const shine=m.specular*Math.max(0,dot(outward,half))**Math.max(1,m.shine);
    const color=front?'rgb('+base.map(c=>Math.round(255*Math.max(0,Math.min(1,c*shade+shine)))).join(',')+')':'#171217';
    return [{points:view.map(v=>`${v[0].toFixed(3)},${v[1].toFixed(3)}`).join(' '),color,depth:view.reduce((s,v)=>s+v[2],0)/view.length}];
  }).sort((a,b)=>a.depth-b.depth);
  return {faces:painted,vertices,colors,sharpness};
}

/** Smooth RGB interpolation reuses the project's depth rasterizer (two packed passes). */
export function polynomialPixels(data:HomePolynomial) {
  const model=polynomialGeometry(data),factor=2;
  const width=Math.max(1,Math.round(data.frame[0]*factor)),height=Math.max(1,Math.round(data.frame[1]*factor));
  const normals=model.vertices.map(()=>[0,0,0]);
  const triangles:number[][]=[];
  // The shared legacy sphere's negative-X cap winds opposite to its body.
  // Keep its historical output by default; new tensor displays opt in to the
  // corrected cap and independent triangle visibility, without filling pixels.
  const rasterFaces=data.triangleVisibility?faces.map(face=>face.length===3&&directions[face[0]][0]<-1+1e-9?[face[0],face[2],face[1]]:face):faces;
  const faceNormals=rasterFaces.map(face=>{
    const [a,b,c]=face.map(i=>model.vertices[i]);
    const n=cross(subtract(b,a),subtract(c,a));
    if(!data.triangleVisibility)for(const i of face)for(let k=0;k<3;k++)normals[i][k]+=n[k];
    else for(let j=1;j<face.length-1;j++){
      const tri=[face[0],face[j],face[j+1]],p=tri.map(i=>model.vertices[i]);
      const tn=cross(subtract(p[1],p[0]),subtract(p[2],p[0]));
      for(const i of tri)for(let k=0;k<3;k++)normals[i][k]+=tn[k];
    }
    return n;
  });
  for(const [index,face] of rasterFaces.entries()){
    if(!data.triangleVisibility&&!data.showBackfaces&&faceNormals[index][2]<=0)continue;
    for(let i=1;i<face.length-1;i++){
      const tri=[face[0],face[i],face[i+1]],p=tri.map(j=>model.vertices[j]);
      if(data.triangleVisibility&&!data.showBackfaces&&cross(subtract(p[1],p[0]),subtract(p[2],p[0]))[2]<=0)continue;
      triangles.push(tri);
    }
  }
  const light=unit(data.light),half=unit([light[0],light[1],light[2]+1]),m=data.material;
  const colors=normals.map((v,i)=>{
    const n=unit([v[0],-v[1],v[2]]);
    if(data.showBackfaces&&n[2]<0)return [.09,.07,.09];
    const shade=m.ambient+m.diffuse*Math.max(0,dot(n,light));
    const specular=m.specular*Math.max(0,dot(n,half))**Math.max(1,m.shine);
    return model.colors[i].map(c=>Math.max(0,Math.min(1,c*shade+specular)));
  });
  const channel=(offset:number)=>model.vertices.map((v,i):RasterVertex=>[
    (v[0]+data.center[0])*factor,(v[1]+data.center[1])*factor,v[2],colors[i][offset],colors[i][offset+1]??0]);
  const rg=frontSurface(channel(0),triangles,width,height),b=frontSurface(channel(2),triangles,width,height);
  const pixels=new Uint8ClampedArray(width*height*4);
  for(let i=0;i<width*height;i++){
    if(!Number.isFinite(rg.depth[i]))continue;
    pixels[i*4]=rg.brightness[i]*255;pixels[i*4+1]=rg.field[i]*255;pixels[i*4+2]=b.brightness[i]*255;pixels[i*4+3]=255;
  }
  return {width,height,pixels};
}
