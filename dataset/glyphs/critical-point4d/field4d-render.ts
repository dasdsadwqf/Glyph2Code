import {surface,type Vec3} from '../_shared/tensor.ts';
import {frontSurface,type RasterVertex} from '../_shared/surface-raster.ts';
import {criticalPoint4dGeometry,projectCriticalPoint,subspaceDistance,type CriticalPoint4dData} from './field4d.ts';

type Vertex={point:Vec3;normal:Vec3;sign:number};
type Mesh={vertices:Vertex[];triangles:number[][]};
const dot=(a:Vec3,b:Vec3)=>a.reduce((s,v,i)=>s+v*b[i],0);
const times=(v:Vec3,s:number):Vec3=>[v[0]*s,v[1]*s,v[2]*s];
const plus=(a:Vec3,b:Vec3):Vec3=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const cross=(a:Vec3,b:Vec3):Vec3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=(v:Vec3):Vec3=>times(v,1/(Math.hypot(...v)||1));
const empty=():Mesh=>({vertices:[],triangles:[]});
function face(mesh:Mesh,points:Vec3[],sign:number){
  let normal=unit(cross(plus(points[1],times(points[0],-1)),plus(points[2],times(points[0],-1))));
  const mean=times(points.reduce(plus,[0,0,0]),1/points.length);
  if(dot(normal,mean)<0)normal=times(normal,-1);
  const start=mesh.vertices.length;
  mesh.vertices.push(...points.map(point=>({point,normal,sign})));
  for(let i=1;i<points.length-1;i++)mesh.triangles.push([start,start+i,start+i+1]);
}
function tube(mesh:Mesh,centers:Vec3[],tangents:Vec3[],radius:number,sign:number,closed:boolean){
  if(centers.length<2||centers.every(p=>Math.hypot(...plus(p,times(centers[0],-1)))<1e-10))return;
  const sides=24,start=mesh.vertices.length;
  for(let i=0;i<centers.length;i++){
    const t=unit(tangents[i]),reference:Vec3=Math.abs(t[2])<.9?[0,0,1]:[0,1,0];
    const first=unit(cross(t,reference)),second=unit(cross(t,first));
    for(let j=0;j<sides;j++){
      const a=j*2*Math.PI/sides,normal=plus(times(first,Math.cos(a)),times(second,Math.sin(a)));
      mesh.vertices.push({point:plus(centers[i],times(normal,radius)),normal,sign});
    }
  }
  const at=(i:number,j:number)=>start+i*sides+(j+sides)%sides;
  for(let i=0;i<(closed?centers.length:centers.length-1);i++)for(let j=0;j<sides;j++){
    const next=(i+1)%centers.length;
    mesh.triangles.push([at(i,j),at(i,j+1),at(next,j+1)],[at(i,j),at(next,j+1),at(next,j)]);
  }
  if(!closed)for(const i of [0,centers.length-1]){
    const normal=times(unit(tangents[i]),i===0?-1:1),points=Array.from({length:sides},(_,j)=>mesh.vertices[at(i,j)].point);
    const base=mesh.vertices.length;mesh.vertices.push(...points.map(point=>({point,normal,sign})));
    for(let j=1;j<sides-1;j++)mesh.triangles.push([base,base+j,base+j+1]);
  }
}
const sphere=surface(1,1);
function skeleton(data:CriticalPoint4dData,model:ReturnType<typeof criticalPoint4dGeometry>){
  const mesh=empty();
  for(const polygon of sphere){
    const offset=mesh.vertices.length;
    mesh.vertices.push(...polygon.map(normal=>({point:times(normal,data.sphereRadius),normal,sign:0})));
    for(let i=1;i<polygon.length-1;i++)mesh.triangles.push([offset,offset+i,offset+i+1]);
  }
  for(const segment of model.segments)tube(mesh,[segment.negative,segment.positive],[segment.positive,segment.positive],data.tubeRadius,segment.sign,false);
  for(const ring of model.rings){
    const [u,v]=ring.vectors,centers:Vec3[]=[],tangents:Vec3[]=[];
    for(let i=0;i<128;i++){
      const a=i*2*Math.PI/128,point=plus(times(u,Math.cos(a)),times(v,Math.sin(a)));
      let tangent=plus(times(u,-Math.sin(a)),times(v,Math.cos(a)));
      if(Math.hypot(...tangent)<1e-10)tangent=Math.hypot(...u)>Math.hypot(...v)?u:v;
      centers.push(point);tangents.push(tangent);
    }
    tube(mesh,centers,tangents,data.tubeRadius,ring.sign,true);
  }
  return mesh;
}
function manifold(data:ReturnType<typeof criticalPoint4dGeometry>['surfaces'][number]){
  const mesh=empty(),{kind,vectors:v,sign}=data;
  if(kind==='quad')face(mesh,[v[0],v[1],times(v[0],-1),times(v[1],-1)],sign);
  else if(kind==='octahedron')for(const a of [-1,1])for(const b of [-1,1])for(const c of [-1,1])face(mesh,[times(v[0],a),times(v[1],b),times(v[2],c)],sign);
  else {
    const u=kind==='bicone'?v[1]:v[0],w=kind==='bicone'?v[2]:v[1];
    const ring=Array.from({length:128},(_,i)=>plus(times(u,Math.cos(i*2*Math.PI/128)),times(w,Math.sin(i*2*Math.PI/128))));
    for(let i=0;i<ring.length;i++){
      const next=ring[(i+1)%ring.length];
      if(kind==='disc')face(mesh,[[0,0,0],ring[i],next],sign);
      else for(const s of [-1,1])face(mesh,[times(v[0],s),ring[i],next],sign);
    }
  }
  return mesh;
}
const light=unit([-.3,.55,.78]),half=unit(plus(light,[0,0,1]));
function paint(vertex:Vertex,isSurface:boolean):Vec3{
  let n=vertex.normal;
  if(isSurface&&n[2]<0)n=times(n,-1);
  const diffuse=Math.max(0,dot(n,light)),spec=Math.max(0,dot(n,half));
  let base:Vec3,shade:number,shine:number;
  if(isSurface){base=vertex.sign>0?[.75,.20,.21]:[.30,.45,.51];shade=.75+.25*diffuse;shine=0;}
  else if(vertex.sign===0){base=[.73,.73,.68];shade=.45+.55*diffuse;shine=.24*spec**18;}
  else {base=vertex.sign>0?[.75,.025,.025]:[.09,.28,.39];shade=vertex.sign>0?.40+.60*diffuse:.60+.40*diffuse;shine=.11*spec**24;}
  return base.map(x=>Math.max(0,Math.min(1,x*shade+shine))) as [number,number,number];
}
function raster(mesh:Mesh,data:CriticalPoint4dData,isSurface:boolean,alpha:number,opposite:Vec3[]){
  const [width,height]=data.frame,vertices=mesh.vertices.map(v=>{
    const [x,y,z]=projectCriticalPoint(v.point,data);
    return [x,y,1/Math.max(.001,1-z/data.cameraDistance)] as Vec3;
  }),colors=mesh.vertices.map(v=>paint(v,isSurface));
  // Reciprocal homogeneous depth and attributes interpolate linearly in screen space.
  const channel=(k:number)=>vertices.map((v,i):RasterVertex=>[...v,colors[i][k]*v[2],(colors[i][k+1]??0)*v[2]]);
  const rg=frontSurface(channel(0),mesh.triangles,width,height),b=frontSurface(channel(2),mesh.triangles,width,height);
  const depth=rg.depth;
  for(let i=0;i<width*height;i++)if(Number.isFinite(depth[i])){
    rg.brightness[i]/=depth[i];rg.field[i]/=depth[i];b.brightness[i]/=depth[i];
  }
  if(isSurface&&data.gap>0&&opposite.some(v=>Math.hypot(...v)>1e-9))for(let i=0;i<width*height;i++){
    if(!Number.isFinite(depth[i]))continue;
    const f=1/(depth[i]*data.scale),z=data.cameraDistance*(1-1/depth[i]);
    const point:Vec3=[(i%width+.5-data.center[0])*f,-(Math.floor(i/width)+.5-data.center[1])*f,z];
    if(subspaceDistance(point,opposite)<data.gap)depth[i]=-Infinity;
  }
  return {depth,red:rg.brightness,green:rg.field,blue:b.brightness,alpha};
}

/** Numeric scene reconstruction; reference images are never read by this renderer. */
export function criticalPoint4dPixels(data:CriticalPoint4dData){
  const model=criticalPoint4dGeometry(data),[width,height]=data.frame;
  const layers=model.surfaces.map(s=>{
    const opposite=data.blocks.filter(b=>b.real*s.sign<0).flatMap(b=>b.axes.map(i=>data.basis[i]));
    const volume=s.vectors.length===3?Math.abs(dot(s.vectors[0],cross(s.vectors[1],s.vectors[2]))):0;
    return raster(manifold(s),data,true,volume>1e-8?.90:.65,opposite);
  });
  layers.push(raster(skeleton(data,model),data,false,1,[]));
  const pixels=new Uint8ClampedArray(width*height*4).fill(255);
  for(let i=0;i<width*height;i++){
    const visible=layers.filter(v=>Number.isFinite(v.depth[i])).sort((a,b)=>a.depth[i]-b.depth[i]);
    for(const layer of visible){
      const rgb=[layer.red[i],layer.green[i],layer.blue[i]];
      for(let k=0;k<3;k++)pixels[i*4+k]=pixels[i*4+k]*(1-layer.alpha)+255*rgb[k]*layer.alpha;
    }
  }
  return {width,height,pixels};
}
