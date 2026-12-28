import {kindlmannSurface,type KindlmannShape,type KindlmannView} from '../_shared/tensor.ts';
import {frontSurface,type RasterVertex} from '../_shared/surface-raster.ts';
export interface PosedKindlmannData {shape:KindlmannShape;linear:number;planar:number;gamma:number;view:KindlmannView}
export function kindlmannPixels(data:PosedKindlmannData){
  const v=data.view,model=kindlmannSurface(data.shape,data.linear,data.planar,data.gamma,1,1,undefined,{...v,smooth:true});
  const scale=Math.max(0,v.scale??100),center=v.center??[50,50],frame=v.frame??[100,100];
  const points=model.geometry!.vertices.map(p=>[center[0]+p[0]*scale,center[1]+p[1]*scale,p[2]*scale,p[3]] as RasterVertex);
  const axes=(model.axes??[]).map(a=>({start:a.start.map((p,i)=>center[i]+p*scale/44),end:a.end.map((p,i)=>center[i]+p*scale/44),depth:a.depth.map(p=>p*scale)}));
  let left=0,top=0,right=frame[0],bottom=frame[1];
  for(const p of [...points,...axes.flatMap(a=>[a.start,a.end])]){
    left=Math.min(left,Math.floor(p[0]-2));top=Math.min(top,Math.floor(p[1]-2));
    right=Math.max(right,Math.ceil(p[0]+2));bottom=Math.max(bottom,Math.ceil(p[1]+2));
  }
  const width=Math.max(1,right-left),height=Math.max(1,bottom-top),ss=2;
  const raster=frontSurface(points.map(p=>[(p[0]-left)*ss,(p[1]-top)*ss,p[2],p[3]] as RasterVertex),model.geometry!.triangles,width*ss,height*ss);
  const axisRadius=Math.max(0,v.axisWidth??.013)*scale/2;
  for(const a of axes){
    const [x,y]=a.start,[ex,ey]=a.end,dx=ex-x,dy=ey-y,den=dx*dx+dy*dy;if(den<1e-12)continue;
    const x0=Math.max(0,Math.floor((Math.min(x,ex)-axisRadius-left)*ss)),x1=Math.min(width*ss-1,Math.ceil((Math.max(x,ex)+axisRadius-left)*ss));
    const y0=Math.max(0,Math.floor((Math.min(y,ey)-axisRadius-top)*ss)),y1=Math.min(height*ss-1,Math.ceil((Math.max(y,ey)+axisRadius-top)*ss));
    for(let yy=y0;yy<=y1;yy++)for(let xx=x0;xx<=x1;xx++){
      const px=left+(xx+.5)/ss,py=top+(yy+.5)/ss,t=Math.max(0,Math.min(1,((px-x)*dx+(py-y)*dy)/den));
      if(Math.hypot(px-x-t*dx,py-y-t*dy)>axisRadius)continue;
      const z=a.depth[0]+t*(a.depth[1]-a.depth[0]),i=yy*width*ss+xx;
      if(z>=raster.depth[i]-1e-6){raster.depth[i]=z;raster.field[i]=1;}
    }
  }
  const pixels=new Uint8ClampedArray(width*height*4);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    let gray=0,count=0;
    for(let dy=0;dy<ss;dy++)for(let dx=0;dx<ss;dx++){
      const i=(y*ss+dy)*width*ss+x*ss+dx;if(!Number.isFinite(raster.depth[i]))continue;
      const b=Math.max(0,Math.min(1,raster.brightness[i]));
      gray+=raster.field[i]===1?17:Math.max(0,Math.min(255,(v.ambient??49)+(v.diffuse??144)*b+(v.specular??0)*b**20));count++;
    }
    if(count){const i=(y*width+x)*4;pixels[i]=pixels[i+1]=pixels[i+2]=gray/count;pixels[i+3]=255*count/(ss*ss);}
  }
  return {pixels,width,height,origin:[left,top] as [number,number]};
}
