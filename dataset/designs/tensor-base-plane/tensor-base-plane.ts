import {generalTensor2d} from '../_shared/general-tensor-2d.ts';
export type BasePlaneVec=[number,number,number];
export interface BasePlaneRecord{tensorId:string;baseMatrix:[[number,number],[number,number]];planeFrame:[BasePlaneVec,BasePlaneVec];axialDirection:BasePlaneVec;axialValue:number}
export interface BasePlaneOptions{scaleMode:'raw'|'unit-frobenius';sharpness:number;eigensticks:boolean}
export interface BasePlaneData{inputKind:'display-proxy'|'record';tensor:BasePlaneRecord;displayOptions:BasePlaneOptions;record:BasePlaneRecord|null;options:BasePlaneOptions|null;frame:[number,number];center:[number,number];scale:number;yaw:number;pitch:number;roll:number;palette:[string,string,string,string];light:BasePlaneVec;ambient:number;diffuse:number;specular:number;shininess:number;stickColor:string;stickWidth:number;softness:number;reference?:number[];atlasSize?:number[];sourceEvidence?:any}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const vec=(v:unknown):v is BasePlaneVec=>Array.isArray(v)&&v.length===3&&v.every(finite);
export const dot3=(a:BasePlaneVec,b:BasePlaneVec)=>a.reduce((s,x,i)=>s+x*b[i]!,0);
const cross=(a:BasePlaneVec,b:BasePlaneVec):BasePlaneVec=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const times=(p:BasePlaneVec,s:number):BasePlaneVec=>p.map(x=>x*s) as BasePlaneVec;
const plus=(a:BasePlaneVec,b:BasePlaneVec):BasePlaneVec=>a.map((x,i)=>x+b[i]!) as BasePlaneVec;
const unit=(p:BasePlaneVec):BasePlaneVec=>times(p,1/Math.hypot(...p));
const rgb=(v:unknown):v is string=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v);

/** Case 1 only. The block and supplied frame define a real 3×3 tensor, not a drawing path. */
export function basePlaneTensor(r:BasePlaneRecord,o:BasePlaneOptions){
 if(!r||typeof r.tensorId!=='string'||!r.tensorId.trim()||!Array.isArray(r.baseMatrix)||r.baseMatrix.length!==2||r.baseMatrix.some(row=>!Array.isArray(row)||row.length!==2||!row.every(finite))||!finite(r.axialValue)||!Array.isArray(r.planeFrame)||r.planeFrame.length!==2||!r.planeFrame.every(vec)||!vec(r.axialDirection))throw Error('Provide tensor ID, finite 2×2 block, orthonormal plane basis, unit eigenaxis and real eigenvalues. Missing entries cannot count as 0');
 if(!o||!['raw','unit-frobenius'].includes(o.scaleMode)||!finite(o.sharpness)||o.sharpness<=0||typeof o.eigensticks!=='boolean')throw Error('Specify raw or unit-frobenius, positive sharpness and eigensticks');
 const [u,v]=r.planeFrame,rawAxis=r.axialDirection;
 if([u,v,rawAxis].some(p=>Math.abs(Math.hypot(...p)-1)>1e-8)||Math.abs(dot3(u,v))>1e-8)throw Error('Plane basis must be orthogonal and all directions unit length');
 const n=cross(u,v),det=dot3(n,rawAxis);if(Math.abs(det)<1e-6)throw Error('Eigenaxis must be independent of the plane. A nearly singular basis prevents reliable tensor reconstruction');
 // Canonical axis orientation prevents arbitrary eigenvector signs changing colours or meshes.
 const sign=rawAxis.find(x=>Math.abs(x)>1e-12)!<0?-1:1,axis=times(rawAxis,sign);
 const P=[u,v,axis],den=dot3(n,axis),inverse=[times(cross(v,axis),1/den),times(cross(axis,u),1/den),times(n,1/den)];
 const maximum=Math.max(...r.baseMatrix.flat().map(Math.abs),Math.abs(r.axialValue));
 const scalar=maximum||1,B=r.baseMatrix.map(row=>row.map(x=>x/scalar)) as [[number,number],[number,number]],z=r.axialValue/scalar;
 const block=[[...B[0],0],[...B[1],0],[0,0,z]],scaled=Array.from({length:3},(_,i)=>Array.from({length:3},(_,j)=>P.reduce((s,p,k)=>s+p[i]!*block[k]!.reduce((t,b,l)=>t+b*inverse[l]![j]!,0),0)));
 const norm=Math.hypot(...scaled.flat()),matrix=scaled.map(row=>row.map(x=>Object.is(x*scalar,-0)?0:x*scalar));if(matrix.flat().some(x=>!Number.isFinite(x)))throw Error('Tensor matrix exceeds double precision range');
 const factor=norm>0?1/norm:0,scale=o.scaleMode==='raw'?scalar*norm:1;if(!Number.isFinite(scale))throw Error('raw scale exceeds double precision range');
 const [a,b]=B[0],[c,d]=B[1],detB=a*d-b*c,trace=a+d,discriminant=(a-d)**2+4*b*c,lambda12=trace/2;
 if(norm&&(!(detB>0)||discriminant>=0&&lambda12*z>0))throw Error('Only invertible same-sign or complex conjugate plane blocks with opposite-sign or zero eigenaxes are supported. Use separate components for SPD or singular planes');
 const gamma=norm?Math.atan2(c-b,a+d):0,cos=Math.cos(gamma),sin=Math.sin(gamma),h11=cos*a+sin*c,h12=cos*b+sin*d,h22=-sin*b+cos*d;
 const sigma1=norm?(h11+h22+Math.hypot(h11-h22,2*h12))/2:0,ratio=sigma1?detB/sigma1**2:0,orientation=Math.atan2(2*h12,h11-h22)/2;
 const shape=norm?generalTensor2d(gamma*180/Math.PI,.5+ratio/(1+ratio*ratio),orientation*180/Math.PI):{outline:[],regime:'ellipse' as const};
 const outline=shape.outline.map(([x,y])=>times(plus(times(u,x),times(v,y)),sigma1*factor*scale));
 const nu=.5+.5*Math.sign(lambda12*z)*(lambda12*lambda12+z*z?Math.abs(cos)*Math.abs(2*lambda12*z)/(lambda12*lambda12+z*z):0)**o.sharpness;
 // λ3 denotes pole magnitude in this boundary parameter. Using its signed value
 // would put the split outside [0,1] for negative poles, contrary to Fig. 1/8.
 const colorCut=sigma1?sigma1/(sigma1+Math.abs(z)):1,axialValue=z*factor*scale;
 const sticks:BasePlaneVec[]=[];
 if(norm&&o.eigensticks){
  const axisCoefficient=((z-lambda12)**2-discriminant/4)*factor*factor*scale;sticks.push(times(axis,axisCoefficient));
  if(discriminant>1e-12){const roots=[lambda12+Math.sqrt(discriminant)/2,lambda12-Math.sqrt(discriminant)/2];for(let i=0;i<2;i++){const l=roots[i]!,rows=[[a-l,b],[c,d-l]],row=Math.hypot(...rows[0]!)>Math.hypot(...rows[1]!)?rows[0]!:rows[1]!,length=Math.hypot(...row);if(!length)continue;const direction=plus(times(u,-row[1]!/length),times(v,row[0]!/length));sticks.push(times(direction,(l-roots[1-i]!)*(l-z)*factor*factor*scale));}}
 }
 return{tensorId:r.tensorId,matrix,frobeniusNorm:scalar*norm,status:norm===0?'zero' as const:z===0?'rank-two' as const:'ready' as const,gamma,singularRatio:ratio,regime:shape.regime,outline,axis,normal:n,axialValue,nu,colorCut,sticks};
}
export type BasePlaneGeometry=ReturnType<typeof basePlaneTensor>;
export interface BasePlaneLayer{color:'front'|'back'|'cap';positions:BasePlaneVec[];normals:BasePlaneVec[];triangles:number[][]}
/** A rational tensor-product patch reduces to A(v)*base(u)+B(v)*pole. */
export function basePlaneMesh(g:BasePlaneGeometry,levels=24){
 const layers:BasePlaneLayer[]=[];if(g.status==='zero')return{layers,sticks:g.sticks};if(!Number.isInteger(levels)||levels<2)throw Error('Surface layer count must be an integer of at least 2');
 const N=g.outline.length,k=Math.SQRT1_2;
 for(const side of [-1,1]){
  const pole=times(g.axis,side*g.axialValue),physicalSign=Math.sign(dot3(g.normal,g.axis))*side*(Math.sign(g.axialValue)||1),ranges=g.colorCut<1?[[0,g.colorCut],[g.colorCut,1]]:[[0,1]];
  for(let band=0;band<ranges.length;band++){
   const layer:BasePlaneLayer={color:band?'cap':physicalSign>0?'front':'back',positions:[],normals:[],triangles:[]},[lo,hi]=ranges[band]!,steps=Math.max(2,Math.round(levels*(hi!-lo!)));
   const curve=(t:number)=>{const a=(1-t)**2,b=2*k*(1-t)*t,c=t*t,total=a+b+c;return[(a+g.nu*b)/total,(g.nu*b+c)/total];};
   for(let i=0;i<=N;i++)for(let j=0;j<=steps;j++){
    const index=i%N,t=lo!+(hi!-lo!)*j/steps,[A,C]=curve(t),p=g.outline[index]!,point=plus(times(p,A!),times(pole,C!));layer.positions.push(point);
    // Preserve the real-eigenvector corners; ellipse normals remain smooth.
    const previous=g.outline[(index+N-1)%N]!,next=g.outline[(index+1)%N]!,tangent=g.regime==='definite'&&index%40===0?plus(next,times(p,-1)):plus(next,times(previous,-1));
    const s=Math.max(1e-6,Math.min(1-1e-6,t)),epsilon=1e-5,L=curve(s-epsilon),R=curve(s+epsilon),dv=plus(times(p,R[0]!-L[0]!),times(pole,R[1]!-L[1]!));
    const normal=g.status==='rank-two'?times(g.normal,physicalSign):times(cross(tangent,dv),physicalSign);layer.normals.push(Math.hypot(...normal)>1e-15?unit(normal):times(g.normal,physicalSign));
   }
   for(let i=0;i<N;i++)for(let j=0;j<steps;j++){const a=i*(steps+1)+j,b=a+steps+1;layer.triangles.push([a,b,a+1],[b,b+1,a+1]);}layers.push(layer);
  }
 }
 return{layers,sticks:g.sticks};
}
export function basePlaneFromRecord(base:BasePlaneData,record:BasePlaneRecord,options:BasePlaneOptions):BasePlaneData{basePlaneTensor(record,options);return{...base,inputKind:'record',record:structuredClone(record),options:structuredClone(options)};}
export function basePlaneData(d:BasePlaneData){
 if(!d||!['display-proxy','record'].includes(d.inputKind)||!Array.isArray(d.frame)||d.frame.length!==2||d.frame.some(x=>!finite(x)||x<=0)||!Array.isArray(d.center)||d.center.length!==2||!d.center.every(finite)||![d.scale,d.yaw,d.pitch,d.roll,d.ambient,d.diffuse,d.specular,d.shininess,d.stickWidth,d.softness].every(finite)||d.scale<=0||Math.min(d.ambient,d.diffuse,d.specular,d.shininess,d.stickWidth,d.softness)<0||!vec(d.light)||Math.hypot(...d.light)<1e-10||!Array.isArray(d.palette)||d.palette.length!==4||!d.palette.every(rgb)||!rgb(d.stickColor))throw Error('Invalid tensor canvas, camera, lighting, RGB palette or material');
 const r=d.inputKind==='record'?d.record:d.tensor,o=d.inputKind==='record'?d.options:d.displayOptions;if(!r||!o)throw Error('Do not substitute display estimates for missing raw tensors or scale options');return basePlaneTensor(r,o);
}
