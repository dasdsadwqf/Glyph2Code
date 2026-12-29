import{textureLines,type TextureData}from'../_shared/texture-table.ts';
import{agentVisColor}from'../_shared/agent-vis.ts';
import{bladderBubbleTone}from'../_shared/bladder-bubble.ts';
type Pair=[number,number];export const weatherChannels=['temperature','pressure','wind','precipitation']as const;
export type WeatherObservation=Record<typeof weatherChannels[number],number|null>;
export interface WeatherBrushData{
 inputKind:'display-estimate'|'observation';empty:boolean;frame:Pair;center:Pair;field:Pair;values:(number|null)[];seed:number;
 palette:{at:number;color:string}[];centerPalette?:{at:number;color:string}[];
 style:{paintWidth:number;paintHeight:number;minCoverage:number;densitySteps:number;angleRange:Pair;corner:number;filaments:number;roughness:number;blur:number;shade:number[];filamentOpacity:number;background:string;viewScale?:Pair};
 observation?:{record:WeatherObservation;domains:Pair[];clipped:boolean[]}|null;
 reference?:[number,number,number,number];atlasSize?:Pair;sourceEvidence?:any;
}
const finite=(...v:number[])=>{if(v.some(x=>typeof x!=='number'||!Number.isFinite(x)))throw Error('Attributes, coordinates and styles must be finite. Use null for unknowns');};
const pair=(p:Pair)=>{if(!Array.isArray(p)||p.length!==2)throw Error('Provide two-dimensional coordinates or attribute domains');finite(...p);};
const hex=(v:string)=>{if(typeof v!=='string'||!/^#[0-9a-f]{6}$/i.test(v))throw Error('Supply six-digit RGB values');};
const unit=(v:number)=>{finite(v);if(v<0||v>1)throw Error('Normalized attributes must lie between 0 and 1');};
function domainsValid(ds:Pair[]){if(!Array.isArray(ds)||ds.length!==4)throw Error('Specify four shared attribute domains');for(const d of ds){pair(d);if(d[1]<=d[0]||!Number.isFinite(d[1]-d[0]))throw Error('Require a finite increasing attribute domain');}}
export function weatherBrushGeometry(d:WeatherBrushData){
 if(!d||!['display-estimate','observation'].includes(d.inputKind)||typeof d.empty!=='boolean'||!d.style||!Array.isArray(d.values)||d.values.length!==4)throw Error('Invalid weather brush input structure');pair(d.frame);pair(d.center);pair(d.field);if([...d.frame,...d.field].some(v=>v<=0)||!Number.isSafeInteger(d.seed))throw Error('Frame and region dimensions must be positive and seed a safe integer');d.values.forEach(v=>{if(v!==null)unit(v);});
 const s=d.style;if(s.viewScale!==undefined){pair(s.viewScale);if(s.viewScale.some(v=>v<=0))throw Error('Axis scale must be positive');}finite(s.paintWidth,s.paintHeight,s.minCoverage,s.densitySteps,s.corner,s.filaments,s.roughness,s.blur,s.filamentOpacity);pair(s.angleRange);if(s.paintWidth<=0||s.paintWidth>1||s.paintHeight<=0||s.paintHeight>1||s.minCoverage<0||s.minCoverage>1||!Number.isSafeInteger(s.densitySteps)||s.densitySteps<1||!Number.isSafeInteger(s.densitySteps*s.densitySteps)||!Number.isSafeInteger(s.filaments)||s.filaments<2||s.corner<0||s.corner>.5||s.roughness<0||s.roughness>.3||s.blur<0||s.filamentOpacity<0||s.filamentOpacity>1||s.angleRange[1]<s.angleRange[0])throw Error('Invalid stroke area, density, texture or direction style');if(!Array.isArray(s.shade)||s.shade.length!==5)throw Error('Specify five shared lightness anchors');s.shade.forEach(v=>{finite(v);if(v<0||v>2)throw Error('Shading anchor must lie between 0 and 2');});hex(s.background);
 if(!Array.isArray(d.palette)||d.palette.length<2||d.palette[0]!.at!==0||d.palette.at(-1)!.at!==1)throw Error('Temperature scale must span 0 to 1');d.palette.forEach((p,i)=>{finite(p.at);hex(p.color);if(i&&p.at<=d.palette[i-1]!.at)throw Error('Color scale must increase');});
 if(d.centerPalette){if(!Array.isArray(d.centerPalette)||d.centerPalette.length<2||d.centerPalette[0]!.at!==0||d.centerPalette.at(-1)!.at!==1)throw Error('Internal brush color scale must span 0 to 1');d.centerPalette.forEach((p,i)=>{finite(p.at);hex(p.color);if(i&&p.at<=d.centerPalette![i-1]!.at)throw Error('Internal color scale must increase');});}
 const unknown=weatherChannels.filter((_,i)=>d.values[i]===null),status=d.empty?'empty':unknown.length?'unknown':'ready',color=status==='ready'?agentVisColor(d.palette,d.values[0]!):'#777777',side=status==='ready'?1+Math.round(d.values[1]!*(s.densitySteps-1)):0,coverage=status==='ready'?s.minCoverage+(1-s.minCoverage)*d.values[2]!:0,angle=status==='ready'?s.angleRange[0]+(s.angleRange[1]-s.angleRange[0])*d.values[3]!:0,scale=Math.sqrt(coverage),w=side?d.field[0]/side*s.paintWidth*scale:0,h=side?d.field[1]/side*s.paintHeight*scale:0,shades=s.shade.map(v=>d.centerPalette&&status==='ready'?agentVisColor([{at:0,color:agentVisColor(d.centerPalette,d.values[0]!)},{at:1,color}],Math.max(0,Math.min(1,v))):bladderBubbleTone(color,v,0));finite(side,coverage,angle,w,h);
 let seed=d.seed|0;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296;};
 const families:Extract<TextureData,{mode:'lines'}>['families']=[];
 if(w>0&&h>0){const spacing=w/(s.filaments-1);for(let i=0;i<s.filaments;i++){
  const u=i/(s.filaments-1),r=s.corner*w,dx=Math.max(0,Math.abs((u-.5)*w)-(w/2-r)),inset=r-Math.sqrt(Math.max(0,r*r-dx*dx)),start=-h/2+inset+(random()-.5)*s.roughness*h,end=h/2-inset+(random()-.5)*s.roughness*h,shade=.96+random()*.08;
  families.push({angle:90,spacing:1,phase:w/2-u*w,width:Math.max(.12,spacing*.8),color:bladderBubbleTone(agentVisColor(shades.map((color,i)=>({at:i/4,color})),u),shade,0),lines:[{drift:0,segments:[[start,end,0,1]],wobble:Array.from({length:7},()=> (random()-.5)*s.roughness*w),opacity:s.filamentOpacity*(.5+random()*.5)}]});
 }}
 const viewScale=s.viewScale??[1,1],lines=textureLines({mode:'lines',frame:[Math.max(w,1),Math.max(h,1)],background:s.background,families},1),brushes=[]as{x:number;y:number;width:number;height:number;angle:number;corner:number;transform:string;lines:ReturnType<typeof textureLines>}[],bounds:Pair[]=[[0,0],[...d.frame]as Pair],a=angle*Math.PI/180,cos=Math.cos(a),sin=Math.sin(a);
 let lx=-w/2,ly=-h/2,rx=w/2,ry=h/2;for(const line of lines)for(const point of line.points.split(' ')){const[x,y]=point.split(',').map(Number);lx=Math.min(lx,x!-line.width/2);ly=Math.min(ly,y!-line.width/2);rx=Math.max(rx,x!+line.width/2);ry=Math.max(ry,y!+line.width/2);}
 if(w>0&&h>0)for(let row=0;row<side;row++)for(let col=0;col<side;col++){
  const x=d.center[0]+((col+.5)/side-.5)*d.field[0],y=d.center[1]+((row+.5)/side-.5)*d.field[1],pad=s.blur*3;
  for(const xx of[lx-pad,rx+pad])for(const yy of[ly-pad,ry+pad])bounds.push([x+viewScale[0]!*(xx*cos-yy*sin),y+viewScale[1]!*(xx*sin+yy*cos)]);
  brushes.push({x,y,width:w,height:h,angle,corner:s.corner*w,transform:`translate(${x} ${y}) scale(${viewScale.join(' ')}) rotate(${angle})`,lines});
 }
 const x=Math.min(...bounds.map(p=>p[0])),y=Math.min(...bounds.map(p=>p[1])),right=Math.max(...bounds.map(p=>p[0])),bottom=Math.max(...bounds.map(p=>p[1]));finite(x,y,right,bottom);const background={x,y,width:right-x,height:bottom-y};return{status,unknown,color,shades,side,coverage,angle,brushes,background,viewBox:`${x} ${y} ${background.width} ${background.height}`};
}
export function weatherBrushFromObservation(base:WeatherBrushData,record:WeatherObservation|null,domains:Pair[]):WeatherBrushData{
 weatherBrushGeometry(base);domainsValid(domains);if(record!==null){if(!record||typeof record!=='object')throw Error('Observation must be a four-attribute record or null');for(const k of weatherChannels)if(record[k]!==null)finite(record[k]);}
 const d=structuredClone(base);d.inputKind='observation';d.empty=record===null;d.values=weatherChannels.map((k,i)=>record===null||record[k]===null?null:Math.max(0,Math.min(1,(record[k]!-domains[i]![0])/(domains[i]![1]-domains[i]![0]))));d.observation=record===null?null:{record:structuredClone(record),domains:domains.map(p=>[...p]as Pair),clipped:weatherChannels.map((k,i)=>record[k]!==null&&(record[k]!<domains[i]![0]||record[k]!>domains[i]![1]))};weatherBrushGeometry(d);return d;
}
