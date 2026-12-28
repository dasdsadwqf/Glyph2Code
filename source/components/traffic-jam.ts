export interface TrafficPoint {id:string;x:number;y:number;minutes:number}
export interface TrafficJamData {
 frame:[number,number];panel:[number,number,number,number];headerPosition:[number,number];fontSize:number;
 status:'observed'|'no-propagation'|'missing';date:string;startMinutes:number|null;endMinutes:number|null;
 highlighted:boolean;pinned:boolean;lineWidth:number;arrowLength:number;arrowWidth:number;arrowOverhang?:number;
 nodes:TrafficPoint[];links:{from:string;to:string}[];ends:{tip:string;from:string;length?:number;width?:number;overhang?:number}[];
 reference?:[number,number,number,number];atlasSize?:[number,number];
}
export function trafficColor(minutes:number){
 if(!Number.isFinite(minutes))throw Error('Duration must be finite');
 const t=Math.max(0,Math.min(1,(minutes-10)/230));
 return `rgb(255,${Math.round(187*(1-t))},${Math.round(61*(1-t))})`;
}
export function trafficTime(minutes:number){
 if(!Number.isInteger(minutes)||minutes<0||minutes>=1440)throw Error('Invalid minute of day');
 return `${String(Math.floor(minutes/60)).padStart(2,'0')}:${String(minutes%60).padStart(2,'0')}`;
}
export function trafficHeader(d:Pick<TrafficJamData,'date'|'status'|'startMinutes'|'endMinutes'>){
 if(!['observed','no-propagation','missing'].includes(d.status))throw Error('Invalid traffic data status');
 const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(d.date);if(!m)throw Error('Invalid date');
 const y=+m[1],month=+m[2],day=+m[3],date=new Date(Date.UTC(y,month-1,day));
 if(date.getUTCFullYear()!==y||date.getUTCMonth()!==month-1||date.getUTCDate()!==day)throw Error('Invalid date');
 const label=`${m[2]}/${m[3]}`;
 return d.status==='observed'&&d.startMinutes!==null&&d.endMinutes!==null?`${label} ${trafficTime(d.startMinutes)} -${trafficTime(d.endMinutes)}`:label;
}
export function trafficGeometry(d:TrafficJamData){
 const header=trafficHeader(d),table=new Map<string,TrafficPoint>();
 if(![...d.frame,...d.panel,...d.headerPosition,d.fontSize,d.lineWidth,d.arrowLength,d.arrowWidth].every(Number.isFinite))throw Error('Display values must be finite');
 for(const node of d.nodes){
  if(table.has(node.id))throw Error('duplicate traffic node ID');
  if(![node.x,node.y,node.minutes].every(Number.isFinite))throw Error('Traffic node values must be finite');
  if(node.x<0||node.x>1||node.y<0||node.y>1)throw Error('Normalized traffic node is outside its domain');
  table.set(node.id,node);
 }
 const lookup=(id:string)=>{const n=table.get(id);if(!n)throw Error('Unknown traffic node '+id);return n;};
 const xy=(n:TrafficPoint):[number,number]=>[d.panel[0]+n.x*d.panel[2],d.panel[1]+n.y*d.panel[3]];
 const edges=d.links.map(link=>{const a=lookup(link.from),b=lookup(link.to);return {a:xy(a),b:xy(b),startColor:trafficColor(a.minutes),endColor:trafficColor(b.minutes)};});
 const heads=d.ends.map(end=>{
  const node=lookup(end.tip),at=xy(node),prev=xy(lookup(end.from)),dx=at[0]-prev[0],dy=at[1]-prev[1],length=Math.hypot(dx,dy);
  if(length<1e-8)throw Error('Traffic arrow has no direction');
  const headLength=end.length??d.arrowLength,h=(end.width??d.arrowWidth)/2,overhang=end.overhang??d.arrowOverhang??0;
  if(![headLength,h,overhang].every(Number.isFinite)||headLength<0||h<0)throw Error('Invalid arrow display dimensions');
  const ux=dx/length,uy=dy/length,tip=[at[0]+ux*overhang,at[1]+uy*overhang],bx=tip[0]-ux*headLength,by=tip[1]-uy*headLength;
  return {points:[tip,[bx-uy*h,by+ux*h],[bx+uy*h,by-ux*h]].map(p=>p.join(',')).join(' '),fill:trafficColor(node.minutes)};
 });
 return {visible:d.status!=='missing',header,edges:d.status==='observed'?edges:[],heads:d.status==='observed'?heads:[],background:d.highlighted?'#e2e2e2':'white'};
}
