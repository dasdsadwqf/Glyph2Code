import{forceArrowGeometry,type ForceArrow}from'../_shared/force-arrow.ts';
export interface ContactSpatialData{
 frame:[number,number];tail:[number,number];bearing:number;level:number;opacity:number;saturation:number;showBase:boolean;
 baseSize:{shaftLength:number;headLength:number;shaftRadius:number;headRadius:number;endAspect:number};
 reference?:[number,number,number,number];atlasSize?:[number,number];
}
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
function hsv(h:number,s:number,v:number){const c=v*s,x=c*(1-Math.abs((h/60)%2-1)),q=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return'rgb('+q.map(n=>Math.round((n+v-c)*255)).join(',')+')';}
export function contactSpatialGeometry(d:ContactSpatialData){
 const size=d.baseSize;
 if(![...d.frame,...d.tail,d.bearing,d.level,d.opacity,d.saturation,...Object.values(size)].every(Number.isFinite)||d.frame.some(v=>v<=0)||[size.shaftLength,size.headLength,size.shaftRadius,size.headRadius].some(v=>v<=0)||size.endAspect<=0||size.endAspect>1)throw new Error('Enter valid contact degree, direction, opacity and positive projection dimensions.');
 const level=clamp(d.level),hue=240*(1-level),saturation=clamp(d.saturation),color=hsv(hue,saturation,1),opacity=clamp(d.opacity);
 // The old force renderer is reused only for geometry. Its legacy green-red transfer function stays unchanged.
 const arrow:ForceArrow={frame:d.frame,tail:d.tail,bearing:d.bearing,shaftLength:size.shaftLength*level,headLength:size.headLength*level,shaftRadius:Math.max(.1,size.shaftRadius*level),headRadius:Math.max(.1,size.headRadius*level),endAspect:size.endAspect,forceLevel:0,saturation,light:[.7,.9,1]};
 const geometry=forceArrowGeometry(arrow),angle=d.bearing*Math.PI/180,axis=[Math.cos(angle),Math.sin(angle)],normal=[-axis[1]!,axis[0]!];
 const extents:number[][]=[];
 for(const[x,r]of[[0,arrow.shaftRadius],[arrow.shaftLength,arrow.shaftRadius],[arrow.shaftLength,arrow.headRadius]]){
  const cx=d.tail[0]+x!*axis[0]!,cy=d.tail[1]+x!*axis[1]!,ex=Math.hypot(r!*size.endAspect*axis[0]!,r!*normal[0]!),ey=Math.hypot(r!*size.endAspect*axis[1]!,r!*normal[1]!);extents.push([cx-ex,cy-ey],[cx+ex,cy+ey]);
 }
 extents.push(geometry.tip);const left=Math.min(0,...extents.map(p=>p[0]!-2)),top=Math.min(0,...extents.map(p=>p[1]!-2)),right=Math.max(d.frame[0],...extents.map(p=>p[0]!+2)),bottom=Math.max(d.frame[1],...extents.map(p=>p[1]!+2));
 return{arrow,geometry,level,hue,color,opacity,visible:level>0,showBase:d.showBase,viewBox:[left,top,right-left,bottom-top].join(' '),shaftPaint:[hsv(hue,saturation,.7),hsv(hue,saturation*.88,1),hsv(hue,saturation,.91),hsv(hue,saturation,.68)],headPaint:[hsv(hue,saturation,.84),hsv(hue,saturation*.92,1),hsv(hue,saturation,.87),hsv(hue,saturation,.67)]};
}
