import type { AirPublicationSelection, AirPublicationSelectionRect } from './airconflict-publication-selection.ts';

type Point = [number, number];
type Box = { left: number; top: number; width: number; height: number };
type Layout = { center: Point; aspect: number; radius: number };
const GRID_X = 17;
const GRID_Y = 15;
const GRID_AREA = GRID_X * GRID_Y;
const tileColumns = [
  [0, [[0,5],[7,8]]], [2, [[0,3],[5,7]]], [4, [[0,8]]],
  [6, [[0,3],[5,7]]], [8, [[0,5],[7,8]]],
] as const;

function boxFor({ center:[cx,cy], aspect, radius }:Layout):Box {
  const left=Math.floor(cx-radius-2), top=Math.floor(cy-radius*aspect-2);
  return { left,top,width:Math.ceil(cx+radius+2)-left,height:Math.ceil(cy+radius*aspect+2)-top };
}

function spans(ink:Float64Array, box:Box, { center:[cx,cy], aspect }:Layout):AirPublicationSelectionRect[] {
  const result:AirPublicationSelectionRect[]=[];
  for(let y=0;y<box.height;y++){
    let start=0, previous=0;
    for(let x=0;x<=box.width;x++){
      const alpha=x<box.width?Math.round(ink[y*box.width+x]!*255):0;
      if(alpha===previous)continue;
      if(previous)result.push({x:box.left+start-cx,y:(box.top+y-cy)/aspect,width:x-start,height:1/aspect,opacity:previous/255});
      previous=alpha;start=x;
    }
  }
  return result;
}

function onBox(layout:Layout):boolean {
  const { center:[x,y],radius,aspect }=layout;
  return Number.isSafeInteger(Math.trunc(x))&&Number.isSafeInteger(Math.trunc(y))&&
    radius>0&&aspect>0&&radius*Math.max(1,aspect)<=64;
}

/** Integer tile blits use the phase of the first tile on the native pixel grid. */
export function nativeAirSelectionFill(pattern:AirPublicationSelection, layout:Layout):AirPublicationSelectionRect[]|undefined {
  if(!onBox(layout))return;
  const [cx,cy]=layout.center;
  const [ux,uy]=[pattern.unitSize[0],pattern.unitSize[1]*layout.aspect];
  const ox=cx+pattern.origin[0],oy=cy+pattern.origin[1]*layout.aspect;
  const periodX=8*ux,periodY=8*uy;
  if(![ox,oy,periodX,periodY].every(Number.isFinite)||Math.min(periodX,periodY)<2)return;
  const box=boxFor(layout),ink=new Float64Array(box.width*box.height);
  const tileX=Math.floor(ox),tileY=Math.floor(oy);
  const tw=Math.ceil(ox+periodX)-tileX,th=Math.ceil(oy+periodY)-tileY;
  const x0=Math.floor((box.left-tileX)/periodX)-1,x1=Math.ceil((box.left+box.width-tileX)/periodX)+1;
  const y0=Math.floor((box.top-tileY)/periodY)-1,y1=Math.ceil((box.top+box.height-tileY)/periodY)+1;
  if((x1-x0+1)*(y1-y0+1)>256)return;
  const down=(value:number,steps:number)=>Math.floor(value*steps+1e-7)/steps;
  for(let tx=x0;tx<=x1;tx++)for(let ty=y0;ty<=y1;ty++){
    const sx=Math.floor(tileX+tx*periodX),sy=Math.floor(tileY+ty*periodY);
    const bx=ox+sx-tileX,by=oy+sy-tileY;
    for(const [column,runs] of tileColumns)for(const [first,last] of runs){
      const left=Math.max(sx,down(bx+(column-1)*ux,GRID_X));
      const right=Math.min(sx+tw,down(bx+(column+1)*ux,GRID_X));
      const top=Math.max(sy,down(by+first*uy,GRID_Y));
      const bottom=Math.min(sy+th,down(by+last*uy,GRID_Y));
      for(let y=Math.max(box.top,Math.floor(top));y<Math.min(box.top+box.height,Math.ceil(bottom));y++){
        const height=Math.max(0,Math.min(y+1,bottom)-Math.max(y,top));
        for(let x=Math.max(box.left,Math.floor(left));x<Math.min(box.left+box.width,Math.ceil(right));x++){
          const width=Math.max(0,Math.min(x+1,right)-Math.max(x,left));
          const i=(y-box.top)*box.width+x-box.left;
          ink[i]=ink[i]!+(1-ink[i]!)*width*height;
        }
      }
    }
  }
  return spans(ink,box,layout);
}

/** Rasterize the straight edge independently of the browser stroke backend. */
export function nativeAirSelectionEdge(layout:Layout, angle:number, width:number):AirPublicationSelectionRect[]|undefined {
  if(!onBox(layout)||width<=0||width>3)return;
  const box=boxFor(layout),ink=new Float64Array(box.width*box.height);
  const [cx,cy]=layout.center;
  const ax=Math.cos(angle),ay=Math.sin(angle)*layout.aspect, length=Math.hypot(ax,ay);
  const dx=ax/length,dy=ay/length,end=layout.radius*length;
  for(let y=0;y<box.height;y++)for(let x=0;x<box.width;x++){
    let inside=0;
    for(let yy=0;yy<GRID_Y;yy++)for(let xx=0;xx<GRID_X;xx++){
      const px=box.left+x+(xx+.5)/GRID_X-cx,py=box.top+y+(yy+.5)/GRID_Y-cy;
      if(Math.abs(px*dx+py*dy)<=end&&Math.abs(px*dy-py*dx)<width/2)inside++;
    }
    ink[y*box.width+x]=inside/GRID_AREA;
  }
  return spans(ink,box,layout);
}

function scan(path:Point[], box:Box):Float64Array {
  const grid=path.map(([x,y]):Point=>[Math.floor(x*GRID_X),Math.floor(y*GRID_Y)]);
  const n=box.height*GRID_Y, first=box.top*GRID_Y;
  const crossings=Array.from({length:n},()=>[] as number[]);
  for(let i=0;i<grid.length;i++){
    let a=grid[i]!,b=grid[(i+1)%grid.length]!;
    if(a[1]>b[1])[a,b]=[b,a];
    for(let y=Math.max(first,a[1]);y<Math.min(first+n,b[1]);y++){
      crossings[y-first]!.push(Math.ceil(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])));
    }
  }
  const result=new Float64Array(box.width*box.height);
  for(let y=0;y<n;y++){
    const row=crossings[y]!;
    if(row.length!==2)continue;
    const left=Math.min(...row),right=Math.max(...row);
    const offset=Math.floor(y/GRID_Y)*box.width;
    for(let x=0;x<box.width;x++){
      const l=(box.left+x)*GRID_X;
      const idx=offset+x;
      result[idx]=result[idx]!+Math.max(0,Math.min(right,l+GRID_X)-Math.max(left,l))/GRID_AREA;
    }
  }
  return result;
}

/** Bevel the outer sector corners, then subtract the inset convex sector. */
export function nativeAirRocRange(layout:Layout, start:number, end:number, width:number):AirPublicationSelectionRect[]|undefined {
  if(!onBox(layout)||width<=0||width>Math.min(3,layout.radius/4)||end-start<.35||end-start>Math.PI-.15)return;
  const box=boxFor(layout),[cx,cy]=layout.center;
  const steps=Math.ceil((end-start)/.09);
  const path:Point[]=[[0,0],...Array.from({length:steps+1},(_,i):Point=>{
    const t=start+(end-start)*i/steps;
    return [layout.radius*Math.cos(t),layout.radius*Math.sin(t)];
  })];
  const inward=path.map(([x,y],i):Point=>{
    const [qx,qy]=path[(i+1)%path.length]!;
    const length=Math.hypot(qx-x,qy-y);
    return [(y-qy)/length,(qx-x)/length];
  });
  const outer:Point[]=[],inner:Point[]=[];
  const toDevice=(x:number,y:number):Point=>[x+cx,y*layout.aspect+cy];
  const w=width/2;
  for(let i=0;i<path.length;i++){
    const [x,y]=path[i]!, [ax,ay]=inward[i]!, [bx,by]=inward[(i+inward.length-1)%inward.length]!;
    const gain=w/(1+ax*bx+ay*by);
    outer.push(toDevice(x-w*bx,y-w*by),toDevice(x-w*ax,y-w*ay));
    inner.push(toDevice(x+gain*(ax+bx),y+gain*(ay+by)));
  }
  const front=scan(outer,box),back=scan(inner,box);
  return spans(front.map((value,index)=>Math.max(0,value-back[index]!)),box,layout);
}
