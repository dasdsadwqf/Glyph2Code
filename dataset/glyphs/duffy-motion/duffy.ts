import { bandPath, jointArc, jointPoint } from '../_shared/mcdaRotation.ts';

export interface DuffyData {
  view: [number,number,number,number];
  scale: number;
  velocity: [number,number,number];
  zeroRadius: number;
  vslColor: string;
  beat: number;
  lateral: number;
  deviation: number | null;
  direction: boolean;
  head: { width:number; height:number; rotation:number; fill:string };
  tail: { length:number; angle:number; width:number; markers:number; color:string; fan:number; fanLength:number };
}

export const velocityPath = (radius:number) => radius > 0 ? jointArc([0,0],radius,[210,510]) : '';

export function beatBand(radius:number, bandRatio:number, amount:number) {
  const frequency=Math.min(50,Math.max(0,amount));
  return frequency > 0 && radius > 0 ? bandPath([0,0],radius*(1+bandRatio/100),radius,[210,210+frequency*6]) : '';
}

export function flagellum(baseRadius:number, length:number, angle:number, markerCount:number) {
  const base = jointPoint(180,baseRadius,[0,0]);
  const end = jointPoint(180+angle,Math.max(0,length),base);
  const count = Math.max(1,Math.min(12,Math.round(markerCount) || 1));
  const markers = Array.from({length:count},(_, i) => jointPoint(180+angle,length*i/Math.max(1,count-1),base));
  return {base,end,markers};
}

export function duffyDisplayViewport(data:DuffyData, bounds:Pick<DOMRect,'x'|'y'|'width'|'height'>) {
  const [x,y,width,height] = data.view;
  const scale = data.scale;
  // SVG getBBox excludes strokes. Cover the miter cap of the fan sector,
  // velocity arcs and tail marks, then retain the entire source viewport.
  const pad = scale * 2 * Math.max(data.tail.width, data.zeroRadius * .105 * 1.2) + 1;
  const left = Math.min(x, Math.floor(bounds.x * scale - pad));
  const top = Math.min(y, Math.floor(bounds.y * scale - pad));
  const right = Math.max(x + width, Math.ceil((bounds.x + bounds.width) * scale + pad));
  const bottom = Math.max(y + height, Math.ceil((bounds.y + bounds.height) * scale + pad));
  return [left,top,right-left,bottom-top];
}
