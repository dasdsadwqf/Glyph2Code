export const fsdsScenarios=['Feature selection','Feature aggregation and weighting','Statistical analysis','Similarity search','Subspace cluster analysis','Data aggregation and weighting','Data selection'];
export interface FsdsMembershipData {
 frame:[number,number];center:[number,number];radius:number;strokeWidth:number;memberships:number[];order:number[];palette:string[];
}
export function fsdsSlices(data:FsdsMembershipData) {
 return [...new Set([...data.order,...fsdsScenarios.map((_,i)=>i)])]
  .filter(i=>i>=0 && i<7 && Number.isFinite(data.memberships[i]) && data.memberships[i]>0)
  .map(i=>({weight:1,color:data.palette[i]}));
}
export function fsdsFrame(data:FsdsMembershipData) {
 const r=data.radius+data.strokeWidth/2;
 const left=Math.min(0,data.center[0]-r),top=Math.min(0,data.center[1]-r);
 return [left,top,Math.max(data.frame[0],data.center[0]+r)-left,Math.max(data.frame[1],data.center[1]+r)-top];
}
