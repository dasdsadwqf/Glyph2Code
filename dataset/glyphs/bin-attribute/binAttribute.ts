export type BinLabel={range:[number,number];decimals:[number,number]}|{category:string;brackets?:boolean};
export interface BinAttributeData {
 frame:[number,number];box:[number,number,number,number];radii:[number,number];plot:[number,number,number,number];
 title:string;titleY:number;titleX?:number;labelY:number;labelX?:number;fontSize:number;titleSize:number;fontFamily?:string;titleWeight?:number;
 strokeWidth:number;borderWidth:number;barWidth:number;step:number;values:number[];selected:number;colors:string[];
 label:BinLabel;stroke:string;selection:string;histogram:boolean;
 clusterOutline?: {colorIndex:number;end:number}[];
}
export function binLabel(label:BinLabel) {
 if('range' in label)return `[${label.range.map((v,i)=>Number.isFinite(v)?v.toFixed(Math.max(0,Math.min(8,label.decimals[i]))):'?').join(' - ')}]`;
 return label.brackets?`[${label.category}]`:label.category;
}
export function binBars(data:BinAttributeData) {
 if(!data.histogram)return [];
 return data.values.map((v,i)=>{
  const value=Number.isFinite(v)?Math.max(0,Math.min(1,v)):0,height=value*data.plot[3];
  return {x:data.plot[0]+i*data.step,y:data.plot[1]+data.plot[3]-height,width:data.barWidth,height,selected:i===data.selected};
 });
}

export function binOutline(data: BinAttributeData) {
 const partitions = data.clusterOutline;
 if (!partitions) return null;
 if (partitions.length === 0 || partitions.length > 64 || partitions.at(-1)?.end !== 1)
  throw new RangeError('Cluster outline must cover one full perimeter');
 let start = 0;
 const segments = partitions.map(({ colorIndex, end }) => {
  const color = data.colors[colorIndex];
  if (!color || !Number.isInteger(colorIndex) || !Number.isFinite(end) || end <= start || end > 1)
   throw new RangeError('Invalid cluster outline segment');
  const segment = { color, start, length: end - start };
  start = end;
  return segment;
 });
 const [x, y, width, height] = data.box;
 const rx = Math.min(width / 2, Math.max(0, data.radii[0]));
 const ry = Math.min(height / 2, Math.max(0, data.radii[1]));
 if (width <= 0 || height <= 0) throw new RangeError('Invalid cluster outline frame');
 const h = width - 2 * rx;
 const v = height - 2 * ry;
 const arc = (dx: number, dy: number) => `a${rx},${ry} 0 0 1 ${dx},${dy}`;
 const path = `M${x + rx},${y}h${h}${arc(rx, ry)}v${v}${arc(-rx, ry)}h${-h}${arc(-rx, -ry)}v${-v}${arc(rx, -ry)}Z`;
 return { path, segments };
}
