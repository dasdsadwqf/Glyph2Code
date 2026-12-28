import {annularPath,polar} from '../_shared/smartadp.ts';
export interface SpeechGazeData {
 frame:[number,number];center:[number,number];radius:number;rings:number;sectors:number;phase:number;
 cells:{ring:number;sector:number;opacity:number}[];unknownInnerRings:number;unknownCells:[number,number][];
 gridColor:string;gridWidth:number;reference?:[number,number,number,number];atlasSize?:[number,number];sourceEvidence?:Record<string,unknown>;
}
const valid=(data:SpeechGazeData,ring:number,sector:number)=>Number.isInteger(ring)&&Number.isInteger(sector)&&ring>=0&&ring<data.rings&&sector>=0&&sector<data.sectors;
export function speechGazeCell(data:SpeechGazeData,ring:number,sector:number):number|null {
 if(!valid(data,ring,sector))return null;
 const value=data.cells.find(cell=>cell.ring===ring&&cell.sector===sector);
 if(value)return value.opacity;
 return ring<data.unknownInnerRings||data.unknownCells.some(v=>v[0]===ring&&v[1]===sector)?null:0;
}
export function setSpeechGazeCell(data:SpeechGazeData,ring:number,sector:number,value:number|null):SpeechGazeData {
 if(!valid(data,ring,sector))return data;
 const cells=data.cells.filter(c=>c.ring!==ring||c.sector!==sector);
 if(value!==null&&Number.isFinite(value))cells.push({ring,sector,opacity:Math.max(0,Math.min(1,value))});
 return {...data,cells};
}
export function speechGazeGeometry(data:SpeechGazeData){
 const [cx,cy]=data.center,step=data.radius/data.rings,angle=360/data.sectors;
 const rings=Array.from({length:data.rings},(_,i)=>(i+1)*step);
 const spokes=Array.from({length:data.sectors},(_,i)=>polar(cx,cy,data.radius,data.phase+i*angle));
 const cells=data.cells.filter(c=>valid(data,c.ring,c.sector)&&c.opacity>0).map(c=>{
  const inner=c.ring*step,outer=(c.ring+1)*step,start=data.phase+c.sector*angle,end=start+angle;
  return {...c,inner,outer,start,end,path:annularPath(cx,cy,outer,inner,start,end)};
 });
 return {rings,spokes,cells};
}
