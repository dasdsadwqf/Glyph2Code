import type {Vec3} from '../_shared/tensor.ts';

export type EigenBlock4d={axes:[number]|[number,number];real:number};
export interface CriticalPoint4dData {
  frame:[number,number];center:[number,number];scale:number;cameraDistance:number;
  /** Images of the four eigenbasis directions, expressed in the subsequent 3D camera coordinates. */
  basis:[Vec3,Vec3,Vec3,Vec3];blocks:EigenBlock4d[];
  tubeRadius:number;sphereRadius:number;gap:number;
  reference?:[number,number,number,number];atlasSize?:[number,number];
}
type Sign=-1|1;
type SurfaceKind='disc'|'quad'|'octahedron'|'bicone';
type Manifold4d={kind:SurfaceKind;vectors:Vec3[];sign:Sign};
const dot=(a:Vec3,b:Vec3)=>a.reduce((s,v,i)=>s+v*b[i],0);
const scale=(v:Vec3,n:number):Vec3=>[v[0]*n,v[1]*n,v[2]*n];

/** Paper §3.4: separating 2/3-manifolds use surfaces; a same-sign 4-volume does not. */
export function criticalPoint4dGeometry(data:CriticalPoint4dData) {
  const occupied=new Set<number>();
  for(const block of data.blocks){
    if(!Number.isFinite(block.real))throw new RangeError('Eigenvalue real parts must be finite');
    for(const axis of block.axes){
      if(!Number.isInteger(axis)||axis<0||axis>3||occupied.has(axis))throw new RangeError('Eigenblocks must partition distinct axes in the four-dimensional eigenbasis');
      occupied.add(axis);
    }
  }
  if(occupied.size!==4)throw new RangeError('Four eigenbasis axes are required');
  const segments:{positive:Vec3;negative:Vec3;sign:Sign}[]=[],rings:{vectors:[Vec3,Vec3];sign:Sign}[]=[];
  const surfaces:Manifold4d[]=[];
  const groups=([-1,1] as const).map(sign=>({sign,blocks:data.blocks.filter(b=>b.real*sign>0)}));
  for(const block of data.blocks){
    if(block.real===0)continue;
    const sign:Sign=block.real<0?-1:1,vectors=block.axes.map(i=>scale(data.basis[i],Math.abs(block.real)));
    if(block.axes.length===1)segments.push({positive:vectors[0],negative:scale(vectors[0],-1),sign});
    else rings.push({vectors:vectors as [Vec3,Vec3],sign});
  }
  for(const {sign,blocks} of groups){
    if(groups.some(g=>g.blocks.length===0))continue;
    const dimension=blocks.reduce((s,b)=>s+b.axes.length,0);
    if(dimension<2||dimension===4)continue;
    const complex=blocks.find(b=>b.axes.length===2);
    const real=blocks.filter(b=>b.axes.length===1);
    const kind:SurfaceKind=dimension===2?(complex?'disc':'quad'):(complex?'bicone':'octahedron');
    const ordered=complex?[...real,complex]:real;
    const vectors=ordered.flatMap(b=>b.axes.map(i=>scale(data.basis[i],Math.abs(b.real))));
    surfaces.push({kind,vectors,sign});
  }
  return {segments,rings,surfaces};
}

export function projectCriticalPoint(v:Vec3,data:CriticalPoint4dData):Vec3 {
  const denominator=Math.max(.001,1-v[2]/data.cameraDistance);
  return [data.center[0]+data.scale*v[0]/denominator,data.center[1]-data.scale*v[1]/denominator,v[2]];
}

/** Gram–Schmidt tolerates projected planes collapsing to lines in the paper's edge views. */
export function subspaceDistance(point:Vec3,vectors:readonly Vec3[]) {
  const orthogonal:Vec3[]=[];
  for(const vector of vectors){
    let v:Vec3=[...vector];
    for(const u of orthogonal){const d=dot(v,u);v=[v[0]-d*u[0],v[1]-d*u[1],v[2]-d*u[2]];}
    const length=Math.hypot(...v);
    if(length>1e-9)orthogonal.push(scale(v,1/length));
  }
  let residual:Vec3=[...point];
  for(const u of orthogonal){const d=dot(residual,u);residual=[residual[0]-d*u[0],residual[1]-d*u[1],residual[2]-d*u[2]];}
  return Math.hypot(...residual);
}
