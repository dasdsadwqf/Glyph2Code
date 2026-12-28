import {annularPath,polar} from '../_shared/smartadp.ts';
export interface TacTrainerData {
  frame:[number,number]; center:[number,number]; radius:number;
  speed:number; spin:number; speedDomain:[number,number]; spinDomain:[number,number]; sweep:number;
  technique:string; position:number|null; highlighted:boolean; selected:boolean;
  selectionFrame?:{center:[number,number];radius:number;width:number};
  layout?:{speedWidth:number;spinRadius:number;spinWidth:number;positionRadius:number;positionWidth:number;labelRadius:number;fontSize:number;gap:number;labelBaseline?:number};
  colors?:{speed:string;spin:string;inactive:string;active:string;background:string;selection:string};
  reference?:[number,number,number,number];atlasSize?:[number,number];
}
const fraction=(value:number,domain:[number,number])=>Number.isFinite(value)&&domain[1]>domain[0]?Math.max(0,Math.min(1,(value-domain[0])/(domain[1]-domain[0]))):0;
export function tacTrainerGeometry(data:TacTrainerData) {
  const [x,y]=data.center,r=data.radius;
  const layout=data.layout??{speedWidth:.18,spinRadius:.74,spinWidth:.16,positionRadius:.48,positionWidth:.15,labelRadius:.34,fontSize:.37,gap:2};
  const band=(radius:number,width:number,sweep:number)=>{
    const count=Math.ceil(sweep/45);
    const separatorAngle=layout.gap*r/radius;
    return Array.from({length:count},(_,i)=>{
      const start=i*45,end=Math.min(sweep,(i+1)*45),roundStart=i===0,roundEnd=i===count-1;
      return {start,end,roundStart,roundEnd,
        path:annularPath(x,y,radius+width/2,radius-width/2,180+start+(roundStart?0:separatorAngle/2),180+end-(roundEnd?0:separatorAngle/2)),
        startCap:polar(x,y,radius,180+start),endCap:polar(x,y,radius,180+end),capRadius:width/2};
    });
  };
  const speedAngle=fraction(data.speed,data.speedDomain)*Math.max(0,Math.min(360,data.sweep));
  const spinAngle=fraction(data.spin,data.spinDomain)*Math.max(0,Math.min(360,data.sweep));
  const position=Array.from({length:4},(_,i)=>({active:data.position!==null&&Math.floor(data.position)===i,
    path:annularPath(x,y,r*layout.positionRadius+r*layout.positionWidth/2,r*layout.positionRadius-r*layout.positionWidth/2,i*45+2,(i+1)*45-2)}));
  const colors=data.colors??{speed:'#e7aa4b',spin:'#ae302d',inactive:'#c7c9c9',active:'#303535',background:'#e2e2e2',selection:'#40516a'};
  return {speedAngle,spinAngle,speed:band(r,r*layout.speedWidth,speedAngle),spin:band(r*layout.spinRadius,r*layout.spinWidth,spinAngle),position,label:data.technique,layout,
    colors,labelFill:data.highlighted?colors.background:'white',selection:data.selectionFrame??{center:data.center,radius:r*1.39,width:r*.085}};
}
