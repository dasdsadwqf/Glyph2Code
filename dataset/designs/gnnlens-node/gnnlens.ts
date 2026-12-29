import {annularPath} from '../_shared/smartadp.ts';
export interface GnnLensData {
 frame:readonly[number,number];center:readonly[number,number];radius:number;selected:boolean;innerRatio:number;
 groundTruth:string;predictions:{model:string;label:string}[];classes:{name:string;color:string}[];
 separatorWidth:number;separatorColor:string;opacity:number;
 reference?:readonly[number,number,number,number];atlasSize?:readonly[number,number];
}
export function gnnLensGeometry(d:GnnLensData){
 if(![...d.frame,...d.center,d.radius,d.innerRatio,d.separatorWidth,d.opacity].every(x=>typeof x==='number'&&Number.isFinite(x))||d.frame.some(x=>x<=0)||d.radius<=0||d.innerRatio<=0||d.innerRatio>=1||d.separatorWidth<0||d.opacity<0||d.opacity>1||typeof d.selected!=='boolean')throw Error('Invalid category ring scale, opacity or bounds. Null cannot count as zero.');
 if(!d.classes.length||new Set(d.classes.map(c=>c.name)).size!==d.classes.length||d.classes.some(c=>!c.name.trim()||!/^#[0-9a-f]{6}$/i.test(c.color)))throw Error('Provide categories with unique names and valid colors.');
 const colors=new Map(d.classes.map(c=>[c.name,c.color]));
 if(!colors.has(d.groundTruth)||!d.predictions.length||d.predictions.some(p=>!p.model.trim()||!colors.has(p.label)))throw Error('The true class and every prediction must belong to the class list. Keep at least one model.');
 const radius=d.radius*(d.selected?2:1),innerRadius=radius*d.innerRatio-d.separatorWidth,[x,y]=d.center,n=d.predictions.length;
 if(innerRadius<=0)throw Error('The ring gap cannot cover the entire center.');
 const middleRadius=radius*d.innerRatio;
 const sectors=d.predictions.map((p,i)=>{const start=-90-180/n+i*360/n,end=start+360/n;return{...p,color:colors.get(p.label)!,start,end,path:n===1?annularPath(x,y,radius,middleRadius,start,start+180)+' '+annularPath(x,y,radius,middleRadius,start+180,end):annularPath(x,y,radius,middleRadius,start,end)};});
 const pad=d.separatorWidth/2+1,l=Math.min(0,x-radius-pad),t=Math.min(0,y-radius-pad),r=Math.max(d.frame[0],x+radius+pad),b=Math.max(d.frame[1],y+radius+pad);
 return{radius,innerRadius,middleRadius,sectors,centerColor:colors.get(d.groundTruth)!,viewBox:[l,t,r-l,b-t].join(' ')};
}
