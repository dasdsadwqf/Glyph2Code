export type Vec2=[number,number];export type Covariance2=[number,number,number];export type Matrix2=[Vec2,Vec2];
export interface JointMomentData{kind:'covariance'|'skew';frame:Vec2;center:Vec2;covariance:Covariance2|null;vector:Vec2|null;scale:number;width:number;fill:string;stroke:string;strokeWidth:number;fillOpacity:number;strokeOpacity:number;baseSkew?:number;reference?:[number,number,number,number];atlasSize?:Vec2;sourceEvidence?:any}
const finite=(...values:number[])=>{if(values.some(v=>typeof v!=='number'||!Number.isFinite(v)))throw Error('Matrix and vector entries must be finite');};
/** Population N covariance and mixed third central moments. B is the transpose of A. */
export function pairedMoments(pairs:Vec2[]){
 if(!Array.isArray(pairs)||!pairs.length)throw Error('Provide at least one pair of samples');for(const p of pairs){if(!Array.isArray(p)||p.length!==2)throw Error('Each sample must be a numeric pair');finite(...p);}
 const n=pairs.length,mean:Vec2=[0,0];for(let j=0;j<2;j++){const origin=pairs[0]![j]!,relative=pairs.reduce((s,p)=>s+(p[j]!-origin)/n,0);mean[j]=origin+relative;}finite(...mean);
 const moments=(i:number,j:number)=>pairs.reduce((sum,p)=>sum+(p[0]-mean[0])**i*(p[1]-mean[1])**j/n,0);
 const covariance:Covariance2=[moments(2,0),moments(1,1),moments(0,2)],a=moments(3,0),b=moments(2,1),c=moments(1,2),d=moments(0,3),skewA:Matrix2=[[a,b],[c,d]],skewB:Matrix2=[[a,c],[b,d]];finite(...covariance,a,b,c,d);
 return{mean,covariance,skewA,skewB,columns:[[a,c],[b,d],[a,b],[c,d]]as Vec2[]};
}
/** The paper applies V to the disk then multiplies by sqrt(maxEigenvalue)/maxEigenvalue. */
export function covarianceDisk(covariance:Covariance2){
 const [xx,xy,yy]=covariance;finite(xx,xy,yy);const size=Math.max(Math.abs(xx),Math.abs(xy),Math.abs(yy));if(size===0)return{rx:0,ry:0,angle:0,values:[0,0]as Vec2};
 const a=xx/size,b=xy/size,d=yy/size,delta=Math.hypot(a-d,2*b),hi=(a+d+delta)/2,lo=(a+d-delta)/2;if(a<0||d<0||lo< -1e-12)throw Error('Covariance must be positive semidefinite');const major=hi*size,minor=Math.max(0,lo)*size;finite(major,minor);const root=Math.sqrt(major);return{rx:root,ry:root===0?0:minor/root,angle:Math.atan2(2*b,a-d)*90/Math.PI,values:[major,minor]as Vec2};
}
/** Undocumented complex/zero-spectrum nonzero cases require a caller's explicit scale, never a silent absolute-eigenvalue substitute. */
export function skewVarianceScale(matrix:Matrix2){
 if(!Array.isArray(matrix)||matrix.length!==2||matrix.some(r=>!Array.isArray(r)||r.length!==2))throw Error('Provide a 2×2 matrix');const[a,b]=matrix[0],[c,d]=matrix[1];finite(a,b,c,d);const scale=Math.max(Math.abs(a),Math.abs(b),Math.abs(c),Math.abs(d));if(scale===0)return 0;const trace=a/scale+d/scale,det=a/scale*(d/scale)-b/scale*(c/scale),disc=trace*trace-4*det;if(disc< -1e-12)throw Error('Complex eigenvalues lack published normalization. Specify scale');const ev=(trace+Math.sqrt(Math.max(0,disc)))/2*scale;if(ev===0)throw Error('A nonzero matrix with zero spectrum requires an explicit scale');return Math.cbrt(ev)/ev;
}
export function jointMomentGeometry(d:JointMomentData){
 finite(...d.frame,...d.center,...(d.covariance??[]),...(d.vector??[]),d.scale,d.width,d.strokeWidth,d.fillOpacity,d.strokeOpacity,d.baseSkew??0);if(!['covariance','skew'].includes(d.kind)||d.frame.some(v=>v<=0)||d.scale<0||d.width<0||d.strokeWidth<0||d.fillOpacity<0||d.fillOpacity>1||d.strokeOpacity<0||d.strokeOpacity>1)throw Error('Invalid display scale or style range');
 if(d.kind==='covariance'&&!d.covariance)throw Error('Provide a covariance matrix');if(d.kind==='skew'&&!d.vector)throw Error('Provide a skewness vector');const ellipse=d.covariance?covarianceDisk(d.covariance):null,[x,y]=d.center,[vx,vy]=d.vector??[0,0],length=Math.hypot(vx,vy)*d.scale,tip:Vec2=[x+vx*d.scale,y+vy*d.scale];finite(length,...tip);const norm=Math.hypot(vx,vy),u:Vec2=norm?[vx/norm,vy/norm]:[0,0],half=d.width/2,skew=d.baseSkew??0,normal:Vec2=[(-u[1]+skew*u[0])*half,(u[0]+skew*u[1])*half];const arrow=length>0&&d.width>0?[`${x+normal[0]},${y+normal[1]}`,`${x-normal[0]},${y-normal[1]}`,tip.join(',')]:[];
 return{viewBox:`0 0 ${d.frame.join(' ')}`,ellipse:ellipse?{...ellipse,rx:ellipse.rx*d.scale,ry:ellipse.ry*d.scale}:null,length,tip,arrow};
}
