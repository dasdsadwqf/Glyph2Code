/*
 * Shape-space interpolation adapted from Teem src/ten/glyph.c (33636d36e6).
 * Copyright 1999–2004 University of Utah; 2005–2008 Gordon Kindlmann;
 * 2009–2012 University of Chicago. LGPL 2.1 or later, with Teem's static
 * linking exception: see licenses/teem.txt.
 * TypeScript adaptation adds finite-input handling, axis provenance and a
 * paper-compatible thorn profile; the optional third argument reproduces
 * Teem's fixed third exponent for independent upstream regression checks.
 */
type Triple = [number, number, number];
type Pair = readonly [number, number];
const vertices: Pair[] = [[1,1],[.5,1],[.75,.75],[1,.5],[1,0],[.5,.5],[0,1],[0,.5],[.25,.25],[.5,0],[0,0]];
const triangles = [[0,1,2],[0,2,3],[1,3,4],[1,4,5],[4,5,9],[1,5,6],[5,6,9],[6,7,9],[7,8,10],[8,9,10]];
const finite = (value: number) => Number.isFinite(value) ? value : 0;
const unit = (value: number) => Math.min(1,Math.max(0,finite(value)));

export function betterquadricZone([u,v]:Pair) {
  if (u>.5) {
    if (u+v>1.5) return u<v ? 0 : 1;
    return 2*u+v>2 ? 2 : u+v>1 ? 3 : 4;
  }
  if (u+v>.5) return u+v>1 ? 5 : 2*u+v>1 ? 6 : 7;
  return u<v ? 8 : 9;
}

export function betterquadricAbc(uv:Pair,betaMax=4,thornGamma=betaMax):Triple {
  const p:Pair=[unit(uv[0]),unit(uv[1])];
  const beta=Math.max(2,Number.isFinite(betaMax)?betaMax:4);
  const ball:Triple=[1,1,1], cylinder:Triple=[1,0,0], hybrid:Triple=[0,beta,2];
  const thorn:Triple=[1,beta,Math.max(.00001,finite(thornGamma))];
  const octa:Triple=[0,2,2], cone:Triple=[1,2,2], half:Triple=[.5,.5,.5];
  const controls = [
    [ball,cylinder,half],[ball,half,cylinder],[octa,cone,thorn],
    [octa,thorn,hybrid],[thorn,hybrid,cone],[cone,hybrid,thorn],
    [hybrid,thorn,octa],[thorn,cone,octa],[cylinder,half,ball],[half,cylinder,ball],
  ];
  const zone=betterquadricZone(p), triangle=triangles[zone].map(i=>vertices[i]);
  const area=(a:Pair,b:Pair,c:Pair)=>Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));
  const weights=[area(triangle[1],triangle[2],p),area(triangle[0],triangle[2],p),area(triangle[0],triangle[1],p)];
  const total=weights.reduce((a,b)=>a+b,0);
  return [0,1,2].map(j=>weights.reduce((sum,w,i)=>sum+w*controls[zone][i][j]/total,0)) as Triple;
}

export function betterquadricDescriptor(eigenvalues:readonly number[],betaMax=4) {
  const sorted=[0,1,2].map(index=>({index,value:finite(eigenvalues[index]??0)})).sort((a,b)=>b.value-a.value);
  const values=sorted.map(v=>v.value) as Triple, order=sorted.map(v=>v.index);
  const norm=Math.hypot(...values), maximum=Math.max(...values.map(Math.abs));
  // At exact semidefinite boundaries the paper's halo must pick a side of
  // the discontinuous base-parameter seam. Preserve the positive limit for
  // nonnegative tensors; the actual eigenvalues and geometry scales stay zero.
  const positiveBoundary=maximum>0&&values.every(v=>v>=0)&&values.some(v=>v===0);
  const [x,y,z]=values.map(v=>maximum?(positiveBoundary&&v===0?1e-12:v/maximum):0);
  const u=maximum?(y+1)/2:0;
  const v=maximum?(x>-z?(z+1)/2-u+1:(x-1)/2-u+1):0;
  const uv:[number,number]=[unit(u),unit(v)], zone=betterquadricZone(uv);
  const pole:0|2=[0,5,6,7,8].includes(zone)?0:2;
  return {values,order,norm,uv,zone,pole,abc:betterquadricAbc(uv,betaMax)};
}

export function betterquadricPoint(abc:readonly number[],pole:0|2,phi:number,theta:number):Triple {
  const [a,b,c]=abc.map(v=>Math.max(.00001,finite(v)));
  const signedPower=(x:number,p:number)=>Math.abs(x)<1e-14?0:Math.sign(x)*Math.abs(x)**p;
  const radial=signedPower(Math.sin(phi),b), z=signedPower(Math.cos(phi),b);
  const x=signedPower(Math.cos(theta),a)*radial;
  const hybridRadius=c===b?radial:Math.max(0,1-Math.abs(z)**(2/c))**(c/2);
  const y=signedPower(Math.sin(theta),a)*hybridRadius;
  return pole===0?[z,-y,x]:[x,y,z];
}

export function quadraticSign(eigenvalues:readonly number[],point:readonly number[]) {
  const value=[0,1,2].reduce((sum,i)=>sum+finite(eigenvalues[i]??0)*point[i]**2,0);
  return Math.sign(value);
}
