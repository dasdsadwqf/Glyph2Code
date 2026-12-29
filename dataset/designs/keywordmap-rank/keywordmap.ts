import {polar} from '../_shared/smartadp.ts';
export interface KeywordMapData {
 frame:[number,number];center:[number,number];radius:number;ranks:[number,number,number];
 color:string;background:string;outline:string;markerColor:string;markerRadius:number;outlineWidth:number;
 reference?:[number,number,number,number];atlasSize?:[number,number];panel?:'purple'|'brown';sourceEvidence?:Record<string,unknown>;
}
export const keywordMapAxes=['AWI influence rank','Betweenness centrality rank','TF-IDF rank'] as const;
const unit=(value:number)=>Number.isFinite(value)?Math.max(0,Math.min(1,value)):0;
export function keywordMapGeometry(data:KeywordMapData){
 const [cx,cy]=data.center,radius=Math.max(0,Number.isFinite(data.radius)?data.radius:0);
 const vertices=data.ranks.map((value,i)=>polar(cx,cy,radius*unit(value),-90+120*i));
 const margin=Math.max(0,data.markerRadius,data.outlineWidth/2)+1;
 const left=Math.min(0,Math.floor(cx-radius-margin)),top=Math.min(0,Math.floor(cy-radius-margin));
 const right=Math.max(data.frame[0],Math.ceil(cx+radius+margin)),bottom=Math.max(data.frame[1],Math.ceil(cy+radius+margin));
 return {vertices,polygon:vertices.map(v=>`${v.x},${v.y}`).join(' '),viewport:[left,top,right-left,bottom-top]};
}
