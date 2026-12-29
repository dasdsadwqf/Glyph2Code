import {symmetricSpectrum} from '../uncertain-tensor.ts';
import {tensorCamera} from '../general-tensor-3d.ts';
import {frontSurface,type RasterVertex} from '../surface-raster.ts';
type V=[number,number,number];
export interface ChromatinData{
 inputKind:'display-estimate'|'point-data';mode:'sphere'|'cone';points:V[]|null;
 shape:{radius:number;halfLength:number;baseRadius:number;axis:V}|null;
 multiplier:number;frame:[number,number];center:[number,number];scale:number;camera:V;
 color:string;background:string;tipRadius:number;degeneratePixelRadius:number;light:V;
 material:{ambient:number;diffuse:number;specular:number;shininess:number;rim:number;rimPower:number};
 reference?:number[];atlasSize?:number[];sourceEvidence?:unknown;
}
const dot=(a:readonly number[],b:readonly number[])=>a.reduce((s,x,i)=>s+x*b[i],0);
const cross=(a:V,b:V):V=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=(a:readonly number[]):V=>{const n=Math.hypot(...a);return a.map(x=>x/n)as V;};
function canonical(a:readonly number[]):V{let v=norm(a),k=0;for(let i=1;i<3;i++)if(Math.abs(v[i])>Math.abs(v[k]))k=i;if(v[k]<0)v=v.map(x=>-x)as V;return v.map(x=>x===0?0:x)as V;}
function vector(x:unknown,n=3){if(!Array.isArray(x)||x.length!==n||x.some(v=>typeof v!=='number'||!Number.isFinite(v)))throw Error('Provide a finite numeric vector');}
function positive(x:number,zero=false){if(typeof x!=='number'||!Number.isFinite(x)||(zero?x<0:x<=0))throw Error('Dimensions and multipliers must be finite and positive except statistical sizes may be zero');}
function pointCloud(p:unknown):asserts p is V[]{if(!Array.isArray(p))throw Error('points must be an array of three-dimensional points');p.forEach(x=>vector(x));}
export function chromatinRegion(points:V[]){
 pointCloud(points);const count=points.length;
 if(!count)return{count,centroid:null,radius:null,normalizationHalfSpan:null,eigenvalues:null,axis:null,axisAmbiguous:true};
 const centroid=points.reduce((s,p)=>s.map((x,i)=>x+p[i]/count)as V,[0,0,0]as V);
 const delta=points.map(p=>p.map((x,i)=>x-centroid[i])as V);
 let radius=0;const lo:V=[Infinity,Infinity,Infinity],hi:V=[-Infinity,-Infinity,-Infinity];
 for(let j=0;j<count;j++){radius=Math.max(radius,Math.hypot(...delta[j]));for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],points[j][k]);hi[k]=Math.max(hi[k],points[j][k]);}}
 const span=Math.max(...hi.map((x,k)=>x-lo[k]));
 const normalizationHalfSpan=.75*span;
 // Frozen author pipeline: bbox enlarged by D/4 on each side; pca-js 1.0.2
 // divides its 3D scatter matrix by 3. These are eigenvalues, not stddevs.
 const c=Array.from({length:3},(_,i)=>Array.from({length:3},(_,j)=>normalizationHalfSpan?delta.reduce((s,p)=>s+(p[i]/normalizationHalfSpan)*(p[j]/normalizationHalfSpan)/3,0):0));
 const spectrum=symmetricSpectrum(c),eigenvalues=spectrum.map(e=>Math.max(0,e.value))as V;
 const axisAmbiguous=eigenvalues[0]<=1e-14||Math.abs(eigenvalues[0]-eigenvalues[1])<=1e-9*Math.max(eigenvalues[0],1e-14);
 return{count,centroid,radius,normalizationHalfSpan,eigenvalues,axis:axisAmbiguous?null:canonical(spectrum[0].vector),axisAmbiguous};
}
function validate(d:ChromatinData){
 if(!d||!['sphere','cone'].includes(d.mode)||!['point-data','display-estimate'].includes(d.inputKind))throw Error('Invalid summary type or data source');
 vector(d.frame,2);vector(d.center,2);vector(d.camera);vector(d.light);if(!Math.hypot(...d.light))throw Error('Lighting direction cannot be zero');
 d.frame.forEach(x=>{positive(x);if(!Number.isInteger(x))throw Error('Canvas dimensions must be integers');});positive(d.scale);positive(d.multiplier);positive(d.tipRadius,true);positive(d.degeneratePixelRadius);
 for(const color of[d.color,d.background])if(!/^#[\da-f]{6}$/i.test(color))throw Error('Use #RRGGBB colors');
 for(const x of Object.values(d.material??{}))positive(x,true);
 for(const k of['ambient','diffuse','specular','shininess','rim','rimPower']as const)if(!Number.isFinite(d.material?.[k]))throw Error('Missing material parameters');
 if(d.material.rim>1||d.material.shininess<1)throw Error('Invalid material range');
 if(d.inputKind==='point-data'){pointCloud(d.points);if(d.shape!==null)throw Error('New point clouds cannot include previous display estimates');}
 else{if(d.points!==null||!d.shape)throw Error('Display estimates exclude scientific point clouds');vector(d.shape.axis);if(!Math.hypot(...d.shape.axis))throw Error('Axis direction cannot be zero');[d.shape.radius,d.shape.halfLength,d.shape.baseRadius].forEach(x=>positive(x,true));}
}
export function chromatinFromPoints(base:ChromatinData,points:V[],options:Partial<Pick<ChromatinData,'mode'|'multiplier'|'scale'>>={}){
 pointCloud(points);const d={...structuredClone(base),...options,inputKind:'point-data' as const,points:points.map(p=>[...p]as V),shape:null};validate(d);return d;
}
export function chromatinGeometry(d:ChromatinData){
 validate(d);const region=d.inputKind==='point-data'?chromatinRegion(d.points!):null,empty=region?.count===0;
 const halfLength=d.mode==='cone'?(region?region.eigenvalues?.[0]??0:d.shape!.halfLength)/d.multiplier:0;
 const baseRadius=(d.mode==='sphere'?(region?region.radius??0:d.shape!.radius):(region?region.eigenvalues?.[1]??0:d.shape!.baseRadius))/d.multiplier;
 // A display cap must not exceed a microscopic region's central radius.
 // Scientific eigenvalues/radius remain unmodified; expose this style clamp.
 const axis=canonical(region?.axis??(region?[1,0,0]:d.shape!.axis)),tip=Math.min(d.tipRadius,baseRadius);
 let topology:'sphere'|'rounded-bicone'|'point'|'line'=d.mode==='sphere'||halfLength<=Math.max(0,baseRadius-tip)+1e-10||region?.axisAmbiguous&&baseRadius>0?'sphere':'rounded-bicone';
 if(baseRadius<1e-14)topology=halfLength<1e-14?'point':'line';
 const rotation=tensorCamera(...d.camera),camera=(p:V)=>[...rotation(p)]as V,u=norm(cross(axis,Math.abs(axis[2])<.9?[0,0,1]:[0,1,0])),v=cross(axis,u);
 const positions:V[]=[],normals:V[]=[],triangles:number[][]=[];
 const profile:{z:number;r:number;nz:number;nr:number}[]=[];
 if(!empty&&topology==='sphere')for(let i=0;i<=48;i++){const a=-Math.PI/2+Math.PI*i/48;profile.push({z:baseRadius*Math.sin(a),r:baseRadius*Math.cos(a),nz:Math.sin(a),nr:Math.cos(a)});}
 if(!empty&&topology==='rounded-bicone'){
  const s=(baseRadius-tip)/halfLength,c=Math.sqrt(1-s*s),upper:{z:number;r:number;nz:number;nr:number}[]=[];
  for(let i=0;i<=16;i++){const a=Math.asin(s)*i/16;upper.push({z:baseRadius*Math.sin(a),r:baseRadius*Math.cos(a),nz:Math.sin(a),nr:Math.cos(a)});}
  upper.push({z:halfLength+tip*s,r:tip*c,nz:s,nr:c});
  for(let i=1;i<=8;i++){const a=Math.asin(s)+(Math.PI/2-Math.asin(s))*i/8;upper.push({z:halfLength+tip*Math.sin(a),r:tip*Math.cos(a),nz:Math.sin(a),nr:Math.cos(a)});}
  profile.push(...upper.slice(1).reverse().map(p=>({...p,z:-p.z,nz:-p.nz})),...upper);
 }
 for(const p of profile)for(let j=0;j<64;j++){
  const t=2*Math.PI*j/64,radial=u.map((x,k)=>x*Math.cos(t)+v[k]*Math.sin(t))as V;
  positions.push(camera(axis.map((x,k)=>x*p.z+radial[k]*p.r)as V));normals.push(camera(axis.map((x,k)=>x*p.nz+radial[k]*p.nr)as V));
 }
 for(let i=0;i<profile.length-1;i++)for(let j=0;j<64;j++){const a=i*64+j,b=i*64+(j+1)%64,c=b+64,e=a+64;triangles.push([a,b,c],[a,c,e]);}
 if(!empty&&topology==='line'){positions.push(camera(axis.map(x=>-x*halfLength)as V),camera(axis.map(x=>x*halfLength)as V));}
 if(!empty&&topology==='point')positions.push([0,0,0]);
 const screen=positions.map(p=>[d.center[0]+p[0]*d.scale,d.center[1]-p[1]*d.scale]);
 const pad=Math.max(3,d.degeneratePixelRadius+2),origin:[number,number]=[Math.min(0,Math.floor(Math.min(...screen.map(p=>p[0]),d.center[0])-pad)),Math.min(0,Math.floor(Math.min(...screen.map(p=>p[1]),d.center[1])-pad))];
 const right=Math.max(d.frame[0],Math.ceil(Math.max(...screen.map(p=>p[0]),0)+pad)),bottom=Math.max(d.frame[1],Math.ceil(Math.max(...screen.map(p=>p[1]),0)+pad));
 const width=right-origin[0],height=bottom-origin[1];if(width*height>16e6)throw Error('Display too large. Reduce scale');
 const displayMark=baseRadius*d.scale<.25?(halfLength*d.scale<.25?'point':'line'):null;
 const markPositions=displayMark==='line'?[camera(axis.map(x=>-x*halfLength)as V),camera(axis.map(x=>x*halfLength)as V)]:[[0,0,0]as V];
 return{status:empty?'empty':'ready',topology,region,halfLength,baseRadius,effectiveTipRadius:tip,tipClamped:tip<d.tipRadius,displayMark,markPositions,positions,normals,triangles,origin,width,height};
}
export function chromatinPixels(d:ChromatinData){
 const g=chromatinGeometry(d),S=2,w=g.width*S,h=g.height*S,light=norm(d.light),halfInput=[light[0],light[1],light[2]+1],half:V=Math.hypot(...halfInput)>1e-14?norm(halfInput):[0,0,1],m=d.material;
 const vertices:RasterVertex[]=g.positions.map((p,i)=>{const n=g.normals[i]??[0,0,1],diffuse=Math.max(0,dot(n,light)),rim=m.rim+(1-m.rim)*Math.max(0,n[2])**m.rimPower;
 return[(d.center[0]+p[0]*d.scale-g.origin[0])*S,(d.center[1]-p[1]*d.scale-g.origin[1])*S,p[2],(m.ambient+m.diffuse*diffuse)*rim,m.specular*Math.max(0,dot(n,half))**m.shininess];});
 const raster=frontSurface(vertices,g.triangles,w,h),color=[1,3,5].map(k=>parseInt(d.color.slice(k,k+2),16)),bg=[1,3,5].map(k=>parseInt(d.background.slice(k,k+2),16));
 if(g.status!=='empty'&&g.displayMark){
  const marks=g.markPositions.map(p=>[(d.center[0]+p[0]*d.scale-g.origin[0])*S,(d.center[1]-p[1]*d.scale-g.origin[1])*S]);
  const a=marks[0],b=marks[marks.length-1],dx=b[0]-a[0],dy=b[1]-a[1],len=dx*dx+dy*dy;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const t=len?Math.max(0,Math.min(1,((x+.5-a[0])*dx+(y+.5-a[1])*dy)/len)):0;if(Math.hypot(x+.5-a[0]-t*dx,y+.5-a[1]-t*dy)<=d.degeneratePixelRadius*S){raster.depth[y*w+x]=0;raster.brightness[y*w+x]=1;}}
 }
 const pixels=new Uint8ClampedArray(g.width*g.height*4);
 for(let y=0;y<g.height;y++)for(let x=0;x<g.width;x++){const idx=(y*g.width+x)*4;for(let k=0;k<3;k++){let sum=0;for(let yy=0;yy<S;yy++)for(let xx=0;xx<S;xx++){const i=(y*S+yy)*w+x*S+xx;sum+=raster.depth[i]===-Infinity?bg[k]:Math.min(255,Math.max(0,color[k]*raster.brightness[i]+255*raster.field[i]));}pixels[idx+k]=sum/(S*S);}pixels[idx+3]=255;}
 return{...g,pixels};
}
