import { betterquadricDescriptor, betterquadricPoint } from './betterquadric.ts';
import { tensorCamera } from '../_shared/general-tensor-3d.ts';
import { frontSurface, type RasterVertex } from '../_shared/surface-raster.ts';

type Triple=[number,number,number];
export interface SchultzTensorData {
  frame:[number,number]; center:[number,number]; scale:number;
  eigenvalues:Triple; camera:Triple;
  representation:'superquadric'|'reynolds'; method:'plain'|'halo'|'offset';
  offset:number; betaMax:number; epsilon:number;
  positive:string; negative:string; light:Triple; ambient:number; specular:number;
  haloPositive?:string; haloNegative?:string; haloZero?:string;
}
const finite=(v:number)=>Number.isFinite(v)?v:0;
const positive=(v:number)=>Math.max(0,finite(v));
const unit=(v:number)=>Math.min(1,positive(v));
const azimuthSteps=96, polarSteps=48;
const directions:[number,number][]=[[0,0]];
for(let i=1;i<polarSteps;i++)for(let j=0;j<azimuthSteps;j++)directions.push([i*Math.PI/polarSteps,j*2*Math.PI/azimuthSteps]);
directions.push([Math.PI,0]);
const triangles:number[][]=[];
for(let j=0;j<azimuthSteps;j++)triangles.push([0,1+j,1+(j+1)%azimuthSteps]);
for(let i=0;i<polarSteps-2;i++)for(let j=0;j<azimuthSteps;j++){
  const a=1+i*azimuthSteps+j,b=1+i*azimuthSteps+(j+1)%azimuthSteps;
  const c=b+azimuthSteps,d=a+azimuthSteps;
  triangles.push([a,b,c],[a,c,d]);
}
for(let j=0;j<azimuthSteps;j++)triangles.push([directions.length-1,1+(polarSteps-2)*azimuthSteps+j,1+(polarSteps-2)*azimuthSteps+(j+1)%azimuthSteps]);

export function schultzGeometry(data:SchultzTensorData,pass:'body'|'halo'='body') {
  const original=data.eigenvalues.map(finite) as Triple;
  const offset=positive(data.offset);
  const values=pass==='halo'||data.method==='offset'
    ?original.map(v=>(v<0?-1:1)*(Math.abs(v)+offset)) as Triple:original;
  const descriptor=betterquadricDescriptor(pass==='halo'?original:values,data.betaMax);
  const blend=positive(data.epsilon)?unit(descriptor.norm/positive(data.epsilon)):1;
  const abc=descriptor.abc.map(v=>1+(v-1)*blend);
  const project=tensorCamera(...data.camera);
  const scale=positive(data.scale);
  const fields:number[]=[];
  const points=directions.map(([phi,theta])=>{
    let originalPoint:Triple;
    if(data.representation==='reynolds'){
      const n:Triple=[Math.sin(phi)*Math.cos(theta),Math.sin(phi)*Math.sin(theta),Math.cos(phi)];
      const q=values.reduce((s,v,i)=>s+v*n[i]**2,0);
      originalPoint=n.map(v=>v*Math.abs(q)) as Triple;fields.push(q);
    }else{
      const base=betterquadricPoint(abc,descriptor.pole,phi,theta);
      originalPoint=[0,0,0];
      descriptor.order.forEach((index,i)=>{originalPoint[index]=base[i]*Math.abs(values[index]);});
      fields.push(descriptor.values.reduce((s,v,i)=>s+v*base[i]**2,0));
    }
    return project(originalPoint).map(v=>v*scale) as Triple;
  });
  const normals:Triple[]=points.map(()=>[0,0,0]);
  for(const face of triangles){
    const [a,b,c]=face.map(i=>points[i]);
    const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=c.map((t,i)=>t-a[i]);
    const normal=[y*w-z*v,z*u-x*w,x*v-y*u];
    const center=a.map((t,i)=>(t+b[i]+c[i])/3);
    const sign=normal.reduce((s,t,i)=>s+t*center[i],0)<0?-1:1;
    for(const index of face)for(let k=0;k<3;k++)normals[index][k]+=normal[k]*sign;
  }
  const light=data.light.map(finite),lightLength=Math.hypot(...light)||1;
  const vertices=points.map((point,i):RasterVertex=>{
    const normal=normals[i],length=Math.hypot(...normal)||1;
    const brightness=unit(normal.reduce((s,v,j)=>s+v*light[j],0)/length/lightLength);
    return [data.center[0]+point[0],data.center[1]-point[1],point[2],brightness,fields[i]];
  });
  return {descriptor,values,vertices,triangles};
}

const rgb=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)||0);
export function schultzPixels(data:SchultzTensorData,supersampling:1|2=2) {
  const body=schultzGeometry(data),halo=data.method==='halo'?schultzGeometry(data,'halo'):undefined;
  let left=0,top=0,right=data.frame[0],bottom=data.frame[1];
  for(const v of [...body.vertices,...(halo?.vertices??[])]){
    left=Math.min(left,Math.floor(v[0]-1));top=Math.min(top,Math.floor(v[1]-1));
    right=Math.max(right,Math.ceil(v[0]+1));bottom=Math.max(bottom,Math.ceil(v[1]+1));
  }
  const width=Math.max(1,right-left),height=Math.max(1,bottom-top),ss=supersampling===1?1:2;
  const raster=(geometry:ReturnType<typeof schultzGeometry>)=>frontSurface(
    geometry.vertices.map(v=>[(v[0]-left)*ss,(v[1]-top)*ss,v[2],v[3],v[4]] as RasterVertex),
    geometry.triangles,width*ss,height*ss);
  const b=raster(body),h=halo?raster(halo):undefined;
  const camera=tensorCamera(...data.camera);
  const inverseColumns=[camera([1,0,0]),camera([0,1,0]),camera([0,0,1])];
  const scale=positive(data.scale)||1;
  const red=rgb(data.positive),blue=rgb(data.negative);
  const trace=data.eigenvalues.reduce((s,v)=>s+finite(v),0),amount=unit(Math.abs(trace)/(Math.hypot(...data.eigenvalues)||1));
  const zero=rgb(data.haloZero??'#666666');
  const end=rgb(trace<0?(data.haloNegative??'#273777'):(data.haloPositive??'#692a17'));
  const haloColor=end.map((v,i)=>zero[i]+(v-zero[i])*amount);
  const pixels=new Uint8ClampedArray(width*height*4);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const color=[0,0,0];let count=0;
    for(let dy=0;dy<ss;dy++)for(let dx=0;dx<ss;dx++){
      const i=(y*ss+dy)*width*ss+x*ss+dx;
      if(Number.isFinite(b.depth[i])){
        // The paper passes untransformed p, not p^T D p, to the fragment
        // shader. Recover p from the interpolated position/depth; evaluating
        // q here avoids large Jensen errors on flat or concave triangles.
        const px=(left+x+(dx+.5)/ss-data.center[0])/scale;
        const py=(data.center[1]-top-y-(dy+.5)/ss)/scale;
        const pz=b.depth[i]/scale;
        let q=0;
        for(let axis=0;axis<3;axis++){
          const column=inverseColumns[axis],lambda=body.values[axis];
          const coordinate=column[0]*px+column[1]*py+column[2]*pz;
          if(data.representation==='reynolds')q+=lambda*coordinate*coordinate;
          else if(lambda)q+=coordinate*coordinate/lambda;
        }
        const base=q<0?blue:red;
        const light=unit(data.ambient)+(1-unit(data.ambient))*b.brightness[i];
        const shine=255*positive(data.specular)*b.brightness[i]**20;
        for(let c=0;c<3;c++)color[c]+=Math.min(255,base[c]*light+shine);
      }else if(h&&Number.isFinite(h.depth[i])){
        for(let c=0;c<3;c++)color[c]+=haloColor[c];
      }else continue;
      count++;
    }
    if(count){const i=(y*width+x)*4;for(let c=0;c<3;c++)pixels[i+c]=color[c]/count;pixels[i+3]=255*count/(ss*ss);}
  }
  return {pixels,width,height,origin:[left,top] as [number,number]};
}
