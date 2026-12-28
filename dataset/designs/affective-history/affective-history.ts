import {annularPath,polar} from '../_shared/smartadp.ts';
export interface AffectChannel {name:'valence'|'arousal'|'dominance';label:string;labelWidth?:number;color:string;inactiveColor?:string;rimColor?:string;values:number[]}
export interface AffectiveHistoryData {
 frame:[number,number];center:[number,number];radius:number;innerRadius:number;gridRadius:number;levels:number;gridWidth:number;inactiveOpacity:number;labelFontSize:number;
 channels:[AffectChannel,AffectChannel,AffectChannel];reference?:[number,number,number,number];atlasSize?:[number,number];
}
export function affectiveHistoryGeometry(d:AffectiveHistoryData){
 const n=d.channels[0].values.length;
 if(n<1||d.channels.some(c=>c.values.length!==n))throw Error('Mismatched history lengths');
 if(!Number.isInteger(d.levels)||d.levels<1||d.channels.some(c=>c.values.some(v=>!Number.isInteger(v)||v<1||v>d.levels)))throw Error('Invalid affective level');
 if(![...d.frame,...d.center,d.radius,d.innerRadius,d.gridRadius,d.gridWidth,d.inactiveOpacity,d.labelFontSize].every(Number.isFinite)||d.innerRadius<=0||d.gridRadius<=d.innerRadius||d.radius<=d.gridRadius)throw Error('Invalid affective layout');
 const [cx,cy]=d.center,step=(d.gridRadius-d.innerRadius)/d.levels;
 const channels=d.channels.map((c,i)=>{
  const start=-90+i*120,end=start+120,reverse=c.name==='arousal';
  // Clockwise text rises outward from its baseline; reversed bottom text rises inward.
  const inset=(d.radius-d.gridRadius)*.125,r=reverse?d.radius-inset:d.gridRadius+inset;
  const offset=reverse?-2.5:3;
  const a=polar(cx,cy,r,(reverse?end:start)+offset),b=polar(cx,cy,r,(reverse?start:end)+offset);
  return {...c,start,end,band:annularPath(cx,cy,d.radius,d.gridRadius,start,end),labelPath:`M ${a.x} ${a.y} A ${r} ${r} 0 0 ${reverse?0:1} ${b.x} ${b.y}`};
 });
 const cells=channels.flatMap((c,channel)=>c.values.flatMap((value,time)=>Array.from({length:d.levels},(_,level)=>({channel,time,level:level+1,active:level<value,fill:c.color,path:annularPath(cx,cy,d.innerRadius+step*(level+1),d.innerRadius+step*level,c.start+120*time/n,c.start+120*(time+1)/n)}))));
 const spokes=Array.from({length:n*3},(_,i)=>({a:polar(cx,cy,d.innerRadius,-90+i*360/(n*3)),b:polar(cx,cy,d.gridRadius,-90+i*360/(n*3))}));
 return {channels,cells,spokes,rings:Array.from({length:d.levels+1},(_,i)=>d.innerRadius+step*i)};
}
export function advanceAffect(d:AffectiveHistoryData,values:[number,number,number]):AffectiveHistoryData {
 const copy=structuredClone(d);copy.channels.forEach((c,i)=>{c.values=[values[i],...c.values.slice(0,-1)];});affectiveHistoryGeometry(copy);return copy;
}
