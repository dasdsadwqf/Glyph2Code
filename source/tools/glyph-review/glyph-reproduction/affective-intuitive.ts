export interface AffectiveIntuitiveData {
 frame:[number,number];center:[number,number];referenceRadius:number;
 valence:number;arousal:number;dominance:number;dominanceGain:number;
 phase:number;shapePhase:number;glow:{base:number;strength:number;width:number};showReference:boolean;
 reference?:[number,number,number,number];atlasSize?:[number,number];
}
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const fraction=(x:number)=>x-Math.floor(x);
function affectColor(v:number,a:number):[number,number,number]{
 if(v===5&&a===5)return [128,128,128];
 const hue=(120-Math.atan2(a-5,v-5)*180/Math.PI+360)%360,h=hue/60,x=255*(1-Math.abs(h%2-1));
 return h<1?[255,x,0]:h<2?[x,255,0]:h<3?[0,255,x]:h<4?[0,x,255]:h<5?[x,0,255]:[255,0,x];
}
export function affectiveIntuitiveModel(d:AffectiveIntuitiveData){
 if([d.valence,d.arousal,d.dominance].some(v=>!Number.isFinite(v)||v<1||v>9))throw Error('Affective rating must be between 1 and 9');
 if(![...d.frame,...d.center,d.referenceRadius,d.dominanceGain,d.phase,d.shapePhase,d.glow.base,d.glow.strength,d.glow.width].every(Number.isFinite)||d.frame.some(v=>v<=0)||d.referenceRadius<=0||d.dominanceGain<0||d.dominanceGain>=.25||d.glow.width<=0)throw Error('Invalid affective display parameters');
 const radius=d.referenceRadius*(1+d.dominanceGain*(d.dominance-5)),delta=d.valence-5;
 const kind: 'circle'|'wave'|'saw'=delta===0?'circle':delta>0?'wave':'saw';
 return {radius,frequency:Math.round(5*Math.abs(delta)),kind,amplitude:radius*(kind==='wave'?.05:kind==='saw'?.1:0)*Math.min(1,Math.abs(delta)),shapePhase:d.shapePhase,color:affectColor(d.valence,d.arousal)};
}
type Model=ReturnType<typeof affectiveIntuitiveModel>;
export function affectiveBoundary(m:Model,theta:number){
 if(m.kind==='circle'||m.frequency===0)return m.radius;
 const t=m.frequency*theta/(2*Math.PI)-m.shapePhase;
 return m.radius+m.amplitude*(m.kind==='wave'?Math.sin(t*2*Math.PI):fraction(t));
}
function whiteAt(d:AffectiveIntuitiveData,rho:number){
 const delta=fraction(rho*.85*d.arousal-d.phase+.5)-.5;
 return clamp(d.glow.base+d.glow.strength*Math.exp(-.5*(delta/d.glow.width)**2));
}
export function affectiveWhite(d:AffectiveIntuitiveData,rho:number){affectiveIntuitiveModel(d);if(!Number.isFinite(rho))throw Error('Invalid normalized radius');return whiteAt(d,rho);}
export function affectiveIntuitivePixels(d:AffectiveIntuitiveData){
 const model=affectiveIntuitiveModel(d);
 const count=Math.max(360,model.frequency*64),angles=Array.from({length:count},(_,i)=>i*2*Math.PI/count);
 if(model.kind==='saw')for(let i=0;i<model.frequency;i++)angles.push((i+model.shapePhase+1-1e-8)*2*Math.PI/model.frequency);
 const points=angles.map(a=>{const r=affectiveBoundary(model,a);return [d.center[0]+r*Math.cos(a),d.center[1]+r*Math.sin(a)];});
 if(d.showReference)points.push([d.center[0]-d.referenceRadius,d.center[1]-d.referenceRadius],[d.center[0]+d.referenceRadius,d.center[1]+d.referenceRadius]);
 // Preserve the calibrated frame at the default state; expand for large valid data.
 const left=Math.min(0,Math.floor(Math.min(...points.map(p=>p[0]))-1)),top=Math.min(0,Math.floor(Math.min(...points.map(p=>p[1]))-1));
 const right=Math.max(Math.ceil(d.frame[0]),Math.ceil(Math.max(...points.map(p=>p[0]))+1)),bottom=Math.max(Math.ceil(d.frame[1]),Math.ceil(Math.max(...points.map(p=>p[1]))+1));
 const width=right-left,height=bottom-top,pixels=new Uint8ClampedArray(width*height*4);pixels.fill(255);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const dx=x+left+.5-d.center[0],dy=y+top+.5-d.center[1],r=Math.hypot(dx,dy);
  const coverage=clamp(affectiveBoundary(model,Math.atan2(dy,dx))-r+.5);
  const reference=d.showReference?clamp(1-Math.abs(r-d.referenceRadius)):0;
  if(!coverage&&!reference)continue;
  const white=whiteAt(d,r/model.radius),offset=(y*width+x)*4;
  for(let k=0;k<3;k++){
   const background=255-reference*110,color=model.color[k]*(1-white)+255*white;
   pixels[offset+k]=background+(color-background)*coverage;
  }
 }
 return {width,height,pixels,offset:[-left,-top] as [number,number]};
}
