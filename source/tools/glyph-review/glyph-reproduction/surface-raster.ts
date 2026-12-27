export type RasterVertex = readonly [number,number,number,number,number?];

export function frontSurface(vertices:RasterVertex[],triangles:number[][],width:number,height:number,
    wireframe?: { faces: readonly boolean[]; width: number }) {
  const depth=new Float32Array(width*height).fill(-Infinity);
  const brightness=new Float32Array(width*height);
  const field=new Float32Array(width*height);
  const wire=wireframe ? new Float32Array(width*height) : undefined;
  for (let i=0;i<triangles.length;i++) {
    const [first,second,third]=triangles[i];
    const [a,b,c]=[vertices[first],vertices[second],vertices[third]];
    const [ux,uy]=[b[0]-a[0],b[1]-a[1]];
    const [vx,vy]=[c[0]-a[0],c[1]-a[1]];
    const denominator=ux*vy-uy*vx;
    if (Math.abs(denominator)<1e-8) continue;
    const edge=wireframe?.faces[i] ? [
      Math.abs(denominator)/Math.hypot(vx,vy),
      Math.abs(denominator)/Math.hypot(ux,uy),
      Math.abs(denominator)/Math.hypot(vx-ux,vy-uy),
    ] : undefined;
    const left=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0])));
    const right=Math.min(width-1,Math.ceil(Math.max(a[0],b[0],c[0])));
    const top=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1])));
    const bottom=Math.min(height-1,Math.ceil(Math.max(a[1],b[1],c[1])));
    for (let y=top;y<=bottom;y++) for (let x=left;x<=right;x++) {
      const [dx,dy]=[x+.5-a[0],y+.5-a[1]];
      const u=(dx*vy-dy*vx)/denominator;
      const v=(ux*dy-uy*dx)/denominator;
      const w=1-u-v;
      if (Math.min(u,v,w)<-1e-6) continue;
      const z=a[2]*w+b[2]*u+c[2]*v;
      const i=y*width+x;
      if (z>depth[i]) {
        depth[i]=z;
        brightness[i]=a[3]*w+b[3]*u+c[3]*v;
        field[i]=(a[4]??0)*w+(b[4]??0)*u+(c[4]??0)*v;
          if (wire && wireframe) {
            wire[i]=edge ? Math.max(0,Math.min(1,wireframe.width+.75-Math.min(u*edge[0],v*edge[1],w*edge[2]))) : 0;
          }
      }
    }
  }
  return {depth,brightness,field,wire};
}


