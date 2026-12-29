import {labToSrgb} from '../_shared/asymmetric-tensor.ts';
export interface GeoPropagationData {
 frame:[number,number];origin:[number,number];cell:[number,number];columns:number;selected:number;
 values:number[];positiveDomain:[number,number];palette:'paper'|'figure1'|'figure2';
 valuesUnit?:'count';
 gridColor:string;gridWidth:number;selectionColor:string;selectionWidth:number;
 reference?:[number,number,number,number];atlasSize?:[number,number];
}
type Triple=[number,number,number];
export function srgbToLab(rgb:Triple):Triple{
 const [r,g,b]=rgb.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});
 const f=(v:number)=>v>(6/29)**3?Math.cbrt(v):v/(3*(6/29)**2)+4/29;
 const x=f((.4124564*r!+.3575761*g!+.1804375*b!)/.95047),y=f(.2126729*r!+.7151522*g!+.072175*b!),z=f((.0193339*r!+.119192*g!+.9503041*b!)/1.08883);
 return [116*y-16,500*(x-y),200*(y-z)];
}
// Paper declares endpoints but not white point. D65 follows the existing project converter.
// Raster calibration is shared per figure, never an independent RGB value per cell.
export const GEO_PALETTES:Record<GeoPropagationData['palette'],[Triple,Triple]>={
 paper:[srgbToLab([198,219,239]),srgbToLab([8,48,107])],
 figure1:[[86.95358276367188,-.8077436685562134,-10.77807903289795],[16.246807098388672,6.192777633666992,-22.8221378326416]],
 figure2:[[86.15667724609375,-.6145983934402466,-10.925298690795898],[63.39455795288086,3.522956371307373,-18.846866607666016]],
};
export function geoPropagationColor(value:number,d:Pick<GeoPropagationData,'positiveDomain'|'palette'>):string{
 if(value===0)return 'rgb(255,255,255)';
 const t=Math.max(0,Math.min(1,(value-d.positiveDomain[0])/(d.positiveDomain[1]-d.positiveDomain[0]))),[lo,hi]=GEO_PALETTES[d.palette];
 const rgb=labToSrgb(...lo.map((v,i)=>v+(hi[i]!-v)*t) as Triple);
 return `rgb(${rgb.map(Math.round).join(',')})`;
}
export function geoPropagationGeometry(d:GeoPropagationData){
 const finite=(v:number)=>typeof v==='number'&&Number.isFinite(v);
 if(![...d.frame,...d.origin,...d.cell,...d.positiveDomain,d.columns,d.selected,d.gridWidth,d.selectionWidth,...d.values].every(finite)
  ||d.frame.some(v=>v<=0)||d.cell.some(v=>v<=0)||!Number.isInteger(d.columns)||d.columns<1||d.values.some(v=>v<0)
  ||d.positiveDomain[0]<=0||d.positiveDomain[1]<=d.positiveDomain[0]||!Object.hasOwn(GEO_PALETTES,d.palette)
  ||!Number.isInteger(d.selected)||!(d.selected===-1||(d.selected>=1&&d.selected<=d.values.length))||d.gridWidth<0||d.selectionWidth<0)
  throw Error('Check time cell values, positive color scale range, column count and current time. Zero remains white.');
 const rows=Math.ceil(d.values.length/d.columns),cells=d.values.map((value,i)=>({index:i+1,x:d.origin[0]+i%d.columns*d.cell[0],y:d.origin[1]+Math.floor(i/d.columns)*d.cell[1],width:d.cell[0],height:d.cell[1],value,fill:geoPropagationColor(value,d)}));
 const selected=d.selected===-1?null:cells[d.selected-1]!,pad=Math.max(d.gridWidth,d.selectionWidth)/2+1;
 const x=Math.min(0,d.origin[0]-pad),y=Math.min(0,d.origin[1]-pad),right=Math.max(d.frame[0],d.origin[0]+Math.min(d.columns,d.values.length)*d.cell[0]+pad),bottom=Math.max(d.frame[1],d.origin[1]+rows*d.cell[1]+pad);
 if(![x,y,right,bottom].every(finite))throw Error('Time grid exceeds display range.');
 const edges=new Set<string>();
 for(let i=0;i<cells.length;i++){
  const c=i%d.columns,r=Math.floor(i/d.columns);
  for(const edge of [[c,r,c+1,r],[c,r+1,c+1,r+1],[c,r,c,r+1],[c+1,r,c+1,r+1]])edges.add(edge.join(','));
 }
 const gridEdges=[...edges].map(edge=>{const[a,b,c,r]=edge.split(',').map(Number);return `M${d.origin[0]+a!*d.cell[0]},${d.origin[1]+b!*d.cell[1]}L${d.origin[0]+c!*d.cell[0]},${d.origin[1]+r!*d.cell[1]}`;});
 return {rows,cells,selected,gridEdges,viewBox:[x,y,right-x,bottom-y].join(' ')};
}
