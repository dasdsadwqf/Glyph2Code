import{diskArrowGeometry,type DiskArrowData}from'./disk-arrow.ts';import{frontSurface,type RasterVertex}from'../_shared/surface-raster.ts';
export function diskArrowPixels(d:DiskArrowData){
 const g=diskArrowGeometry(d),S=2,w=g.width*S,h=g.height*S,r=Math.hypot(...d.light),light=d.light.map(v=>v/r),hv=[light[0]!,light[1]!,light[2]!+1],hn=Math.hypot(...hv),half=hn?hv.map(v=>v/hn):[0,0,1];const stable=(v:number)=>Math.abs(v)<1e7?Math.round(v*1e8)/1e8:v;
 const layers=g.parts.map(part=>{const m=d.materials[part.name];const vertices:RasterVertex[]=part.positions.map((p,i)=>{const n=part.normals[i]!,diffuse=Math.max(0,n.reduce((s,v,k)=>s+v*light[k]!,0)),specular=m.specular*Math.max(0,n.reduce((s,v,k)=>s+v*half[k]!,0))**m.shininess;return[stable((d.tail[0]+p[0]*d.scale-g.origin[0])*S),stable((d.tail[1]-p[1]*d.scale-g.origin[1])*S),stable(p[2]),m.ambient+m.diffuse*diffuse,specular];});return{name:part.name,color:[1,3,5].map(i=>parseInt(m.color.slice(i,i+2),16)),...frontSurface(vertices,part.triangles,w,h)};});
 const pixels=new Uint8ClampedArray(g.width*g.height*4),partMap=new Uint8Array(g.width*g.height),visiblePartPixels={disk:0,shaft:0,head:0},codes={disk:1,shaft:2,head:3};
 for(let y=0;y<g.height;y++)for(let x=0;x<g.width;x++){
  const sums=[0,0,0],counts=[0,0,0,0];for(let dy=0;dy<S;dy++)for(let dx=0;dx<S;dx++){
   const i=(y*S+dy)*w+x*S+dx;let chosen=-1,z=-Infinity;for(let j=0;j<layers.length;j++)if(layers[j]!.depth[i]!>z){z=layers[j]!.depth[i]!;chosen=j;}
   if(chosen<0){for(let k=0;k<3;k++)sums[k]!+=255;counts[0]!++;continue;}const p=layers[chosen]!;counts[codes[p.name]]!++;for(let k=0;k<3;k++)sums[k]!+=Math.max(0,Math.min(255,p.color[k]!*p.brightness[i]!+255*p.field[i]!));
  }
  const i=y*g.width+x;for(let k=0;k<3;k++)pixels[i*4+k]=sums[k]!/(S*S);pixels[i*4+3]=255;const code=counts.indexOf(Math.max(...counts));partMap[i]=code;if(code>0)visiblePartPixels[(['disk','shaft','head']as const)[code-1]!]++;
 }
 return{...g,pixels,partMap,visiblePartPixels};
}
