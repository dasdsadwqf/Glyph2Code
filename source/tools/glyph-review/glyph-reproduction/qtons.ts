export interface QtonsData {mode:'hatch'|'distinct';value:number;frame:[number,number];center:[number,number];size:number;background:string;reference?:[number,number,number,number];atlasSize?:[number,number]}
type Point=[number,number];
/** Signed ordinal display coordinates: five magnitudes per side, not recovered scalar units. */
export function qtonsGeometry(d:QtonsData){
 if(!['hatch','distinct'].includes(d.mode))throw Error('Unsupported QTonS sequence');
 if([d.value,...d.frame,...d.center,d.size].some(v=>typeof v!=='number'||!Number.isFinite(v)))throw Error('Finite numeric QTonS inputs required');
 if(d.size<=0||d.frame.some(v=>v<=0))throw Error('Positive frame and size required');
 const t=Math.min(1,Math.abs(d.value)),level=t===0?0:Math.min(5,Math.max(1,Math.ceil(t*5-1e-10))),positive=d.value>0,fill=positive?'#ffffff':'#38393a',k=d.size/100,[cx,cy]=d.center;
 let kind='empty',radius=0,innerRadius=0,width=0,height=0,inkArea:number|undefined=0;const lines:number[][]=[],diamond:Point[]=[],bounds:Point[]=[];
 if(level&&d.mode==='hatch'){
  kind='hatch';width=12.2*k;const half=(level===1?60:110)*k/2;
  lines.push([cx-half,cy,cx+half,cy]);if(level>=3)lines.push([cx,cy-half,cx,cy+half]);
  if(level>=4){const a=51*k,sign=positive?1:-1;lines.push([cx-a,cy-sign*a,cx+a,cy+sign*a]);if(level===5)lines.push([cx-a,cy+sign*a,cx+a,cy-sign*a]);}
  for(const[x,y,u,v]of lines){const length=Math.hypot(u!-x!,v!-y!),nx=-(v!-y!)/length*width/2,ny=(u!-x!)/length*width/2;bounds.push([x!+nx,y!+ny],[x!-nx,y!-ny],[u!+nx,v!+ny],[u!-nx,v!-ny]);}
  inkArea=undefined; // Overlapping hatch strokes require their union, not a misleading sum of areas.
 }else if(level){
  kind=['dot','dash','ring','disk','diamond'][level-1]!;
  if(kind==='dash'){width=76*k;height=12.5*k;bounds.push([cx-width/2,cy-height/2],[cx+width/2,cy+height/2]);inkArea=width*height;}
  else if(kind==='diamond'){const r=62*k;diamond.push([cx,cy-r],[cx+r,cy],[cx,cy+r],[cx-r,cy]);bounds.push(...diamond);inkArea=2*r*r;}
  else{radius=(kind==='dot'?16:45)*k;innerRadius=kind==='ring'?33*k:0;bounds.push([cx-radius,cy-radius],[cx+radius,cy+radius]);inkArea=Math.PI*(radius*radius-innerRadius*innerRadius);}
 }
 const left=Math.min(0,Math.floor(Math.min(d.frame[0],...bounds.map(p=>p[0])))),top=Math.min(0,Math.floor(Math.min(d.frame[1],...bounds.map(p=>p[1])))),right=Math.max(d.frame[0],Math.ceil(Math.max(0,...bounds.map(p=>p[0])))),bottom=Math.max(d.frame[1],Math.ceil(Math.max(0,...bounds.map(p=>p[1]))));
 return {kind,level,fill,lines,diamond,radius,innerRadius,width,height,inkArea,viewBox:[left,top,right-left,bottom-top] as [number,number,number,number]};
}
