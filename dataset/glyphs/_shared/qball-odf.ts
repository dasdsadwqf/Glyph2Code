import { frontSurface, type RasterVertex } from './surface-raster.ts';
import type { Vec3 } from './tensor.ts';

export type OdfCoefficients = number[];
export type QBallOdf = {
  frame:[number,number];
  center:[number,number];
  scale:number;
  coefficients:OdfCoefficients;
  gain:number;
};

const order=8;
const degrees=[0,2,4,6,8];
const factorial=[1];
for (let i=1;i<=2*order;i++) factorial.push(i*factorial[i-1]);
const modes=degrees.flatMap(l=>Array.from({length:2*l+1},(_,i)=>{
  const m=i-l;
  const a=Math.abs(m);
  return {l,m,a,normalization:Math.sqrt((2*l+1)*factorial[l-a]/(4*Math.PI*factorial[l+a]))*(m ? Math.SQRT2 : 1)};
}));

export function sphericalHarmonics(polar:number,azimuth:number) {
  const x=Math.cos(polar);
  const root=Math.sin(polar);
  const p=Array.from({length:order+1},()=>new Float64Array(order+1));
  p[0][0]=1;
  for (let m=0;m<=order;m++) {
    if (m) p[m][m]=-(2*m-1)*root*p[m-1][m-1];
    if (m<order) p[m+1][m]=(2*m+1)*x*p[m][m];
    for (let l=m+2;l<=order;l++) {
      p[l][m]=((2*l-1)*x*p[l-1][m]-(l+m-1)*p[l-2][m])/(l-m);
    }
  }
  return modes.map(({l,m,a,normalization})=>
    normalization*p[l][a]*(m<0 ? Math.sin(a*azimuth) : Math.cos(a*azimuth)));
}

export function harmonicRadius(coefficients:OdfCoefficients, basis:readonly number[]) {
  return basis.reduce((sum,v,i)=>sum+v*(coefficients[i]??0),0);
}

const azimuthSteps=96;
const polarSteps=48;
const mesh=Array.from({length:polarSteps+1},(_,i)=>Array.from({length:azimuthSteps},(_,j)=>{
  const a=i*Math.PI/polarSteps;
  const b=j*2*Math.PI/azimuthSteps;
  const direction:Vec3=[Math.sin(a)*Math.cos(b),Math.sin(a)*Math.sin(b),Math.cos(a)];
  return { direction, basis:sphericalHarmonics(a,b) };
})).flat();
const triangles=Array.from({length:polarSteps},(_,i)=>Array.from({length:azimuthSteps},(_,j)=>{
  const k=(j+1)%azimuthSteps;
  const a=i*azimuthSteps;
  const b=a+azimuthSteps;
  return [[a+j,b+j,b+k],[a+j,b+k,a+k]];
})).flat(2);

const clamp=(x:number)=>Math.min(1,Math.max(0,x));
const positive:Vec3[]=[[181,166,120],[113,157,98],[49,126,115],[32,85,118],[29,47,111]];
const negative:Vec3[]=[[181,166,120],[218,155,73],[207,105,51],[173,47,42],[128,22,52]];

function tone(value:number) {
  const palette=value<0 ? negative : positive;
  const p=(palette.length-1)*clamp(Math.abs(value));
  const i=Math.min(palette.length-2,Math.floor(p));
  return palette[i].map((c,j)=>c+(p-i)*(palette[i+1][j]-c));
}

function geometry(data:QBallOdf) {
  const [cx,cy]=data.center;
  const field=mesh.map(({basis})=>harmonicRadius(data.coefficients,basis));
  const maxValue=Math.max(.01,...field.map(Math.abs));
  const points=mesh.map(({direction},i)=>direction.map(v=>v*Math.abs(field[i])*data.scale*data.gain));
  const normals=points.map(()=>[0,0,0]);
  for (const [i,j,k] of triangles) {
    const a=points[i], b=points[j], c=points[k];
    const [x,y,z]=b.map((v,n)=>v-a[n]), [u,v,w]=c.map((v,n)=>v-a[n]);
    const d=[y*w-z*v,z*u-x*w,x*v-y*u];
    const sign=d.reduce((sum,t,n)=>sum+t*a[n],0)<0 ? -1 : 1;
    for (const vertex of [i,j,k]) for (let n=0;n<3;n++) {
      normals[vertex][n]+=d[n]*sign;
    }
  }
  return points.map(([x,y,z],i):RasterVertex=>{
    const [a,b,c]=normals[i];
    const light=Math.max(0,(.42*a-.58*b+.7*c)/(Math.hypot(a,b,c)||1));
    return [cx+x,cy+y,z,light,field[i]/maxValue];
  });
}

export function qBallOdfPixels(data:QBallOdf) {
  const [width,height]=data.frame;
  const {depth,brightness,field}=frontSurface(geometry(data),triangles,width,height);
  const rgba=new Uint8ClampedArray(4*depth.length);
  for (let i=0;i<depth.length;i++) {
    if (!Number.isFinite(depth[i])) continue;
    const colour=tone(field[i]);
    const light=.64+.36*brightness[i];
    const shine=24*brightness[i]**8;
    for (let c=0;c<3;c++) rgba[4*i+c]=colour[c]*light+shine;
    rgba[4*i+3]=255;
  }
  return rgba;
}
