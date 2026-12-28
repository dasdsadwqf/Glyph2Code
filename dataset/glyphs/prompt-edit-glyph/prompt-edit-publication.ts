import { interpolate } from '../_shared/publication-jpeg-sampling';

type Point = readonly [number, number];
type Bounds = readonly [number, number, number, number];
type Rgb = readonly [number, number, number];

interface Edge {
  centerX: number;
  slope: number;
  width: number;
  taper: number;
  gray: number;
}

export interface PromptEditPublication {
  profile: 'prompt-edit-fig3-native-v1';
  frame: Point;
  fixedCrop: Bounds;
  nativeSize: Point;
  sourceEnvelope: Bounds;
  workingTile: Bounds;
  disk: { center: Point; radius: number; outline: number; softness: number; ink: Rgb };
  context: { paperGray: number; edges: readonly [Edge, Edge]; adjacentLabel?: { x: number; softness: number } };
  divider?: { centerX: number; width: number; softness: number };
}

const blend=(distance:number, width:number)=>Math.max(0,Math.min(1,.5-distance/width));
const white:Rgb=[255,255,255];

export function promptEditPublicationPixels(data:PromptEditPublication) {
  const [left,top,right,bottom]=data.workingTile;
  const w=right-left,h=bottom-top;
  const native=new Float64Array(w*h*3);
  const {center,radius,outline,softness,ink}=data.disk;
  const {paperGray,edges,adjacentLabel}=data.context;
  for(let y=0;y<h;y++) {
    const py=y+top+.5-center[1];
    const edge=edges[py<=0?0:1];
    const centerX=edge.centerX+edge.slope*py;
    const edgeRadius=(edge.width+py*edge.taper)/2;
    const edgeScale=Math.hypot(1,edge.slope);
    for(let x=0;x<w;x++) {
      const px=x+left+.5;
      const color=[paperGray,paperGray,paperGray];
      function paint(shade:Rgb,alpha:number) {
        for(let c=0;c<3;c++) color[c]=color[c]!*(1-alpha)+shade[c]!*alpha;
      }
      paint([edge.gray,edge.gray,edge.gray],blend((Math.abs(px-centerX)-edgeRadius)/edgeScale,softness));
      if(adjacentLabel) {
        const distance=.94*(adjacentLabel.x-px)+.33*py-.048*py*py;
        paint(white,blend(distance,adjacentLabel.softness));
      }
      const distance=Math.hypot(px-center[0],py);
      paint(white,blend(distance-radius-outline,softness));
      const diskAlpha=blend(distance-radius,softness);
      paint(ink,diskAlpha);
      if(data.divider) {
        const d=data.divider;
        paint(white,blend(Math.abs(px-d.centerX)-d.width/2,d.softness)*diskAlpha);
      }
      native.set(color,3*(y*w+x));
    }
  }
  const [outW,outH]=data.frame;
  const [l,t,r,b]=data.sourceEnvelope;
  const [fx,fy]=data.fixedCrop;
  const sx=(r-l)/data.nativeSize[0],sy=(b-t)/data.nativeSize[1];
  const pixels=new Uint8ClampedArray(outW*outH*4);
  for(let y=0;y<outH;y++) {
    for(let x=0;x<outW;x++) {
      const point=(y*outW+x)*4;
      const cx=(x+fx+.5-l)/sx-.5-left,cy=(y+fy+.5-t)/sy-.5-top;
      for(let c=0;c<3;c++) pixels[point+c]=interpolate(native,w,h,cx,cy,3,c);
      pixels[point+3]=255;
    }
  }
  return {width:outW,height:outH,pixels};
}
