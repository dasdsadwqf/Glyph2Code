export interface EdgeParticleEvent{at:number;length:number}
export interface EdgeParticleData{
 frame:[number,number];from:[number,number];to:[number,number];nodeRadius:number;nodeStroke:number;showNodes:boolean;nodeOffsets?:[[number,number],[number,number]];
 edgeWidth:number;edgeColor:string;borderColor:string;particleColor:string;particleHeight:number;particleOffsetY:number;
 pattern:EdgeParticleEvent[];frequency:number;speed:number;time:number;phase:number;playing:boolean;clockReset?:number;focus:'pattern'|'frequency'|'speed';
 reference?:[number,number,number,number];atlasSize?:[number,number];
}
export function createEdgeClock(){let elapsed=0,last:number|undefined;return{tick(now:number){if(last!==undefined)elapsed+=Math.max(0,(now-last)/1000);last=now;return elapsed;},pause(){last=undefined;},reset(){elapsed=0;last=undefined;}};}
export function edgeParticleGeometry(d:EdgeParticleData){
 if(![...d.frame,...d.from,...d.to,...(d.nodeOffsets?.flat()??[]),d.nodeRadius,d.nodeStroke,d.edgeWidth,d.particleHeight,d.particleOffsetY,d.frequency,d.speed,d.time,d.phase].every(Number.isFinite)||d.frame.some(v=>v<=0)||d.nodeRadius<0||d.nodeStroke<0||d.edgeWidth<=0||d.particleHeight<=0||d.frequency<0||d.speed<0)throw new Error('Enter valid times, nonnegative frequency and speed and positive display dimensions.');
 if(!Array.isArray(d.pattern)||d.pattern.some(p=>!Number.isFinite(p.at)||p.at<0||p.at>=1||!Number.isFinite(p.length)||p.length<=0))throw new Error('Rhythm events require at in [0,1) and positive length.');
 const dx=d.to[0]-d.from[0],dy=d.to[1]-d.from[1],length=Math.hypot(dx,dy),angle=Math.atan2(dy,dx)*180/Math.PI;
 if(length===0)throw new Error('Edge endpoints must be distinct.');
 const particles:{key:string;birth:number;position:number;x:number;length:number}[]=[];
 if(d.frequency>0&&d.speed>0){
  if(d.pattern.length*(Math.ceil(d.frequency/d.speed)+2)>4096)throw new Error('Too many particles expected. Lower the frequency or increase speed.');
  d.pattern.forEach((p,i)=>{const low=Math.ceil((d.time-1/d.speed-d.phase)*d.frequency-p.at-1e-10),high=Math.floor((d.time-d.phase)*d.frequency-p.at+1e-10);for(let cycle=low;cycle<=high;cycle++){const birth=d.phase+(cycle+p.at)/d.frequency,position=Math.max(0,Math.min(1,(d.time-birth)*d.speed));particles.push({key:i+':'+cycle,birth,position,x:position*length-p.length/2,length:p.length});}});
 }
 particles.sort((a,b)=>a.position-b.position);
 const nodeFrom=d.nodeOffsets?.[0]??[0,0],offsetTo=d.nodeOffsets?.[1]??[0,0],nodeTo=[length+offsetTo[0],offsetTo[1]];
 const margin=Math.max(d.showNodes?d.nodeRadius+d.nodeStroke/2:0,d.edgeWidth/2,Math.abs(d.particleOffsetY)+d.particleHeight/2)+1,cos=dx/length,sin=dy/length;
 const points=[d.from,d.to,...(d.showNodes?[nodeFrom,nodeTo].map(p=>[d.from[0]+p[0]!*cos-p[1]!*sin,d.from[1]+p[0]!*sin+p[1]!*cos]):[])];
 const left=Math.min(0,...points.map(p=>p[0]!-margin)),top=Math.min(0,...points.map(p=>p[1]!-margin)),right=Math.max(d.frame[0],...points.map(p=>p[0]!+margin)),bottom=Math.max(d.frame[1],...points.map(p=>p[1]!+margin));
 return{length,angle,particles,nodeFrom,nodeTo,viewBox:[left,top,right-left,bottom-top].join(' ')};
}
