export type CoiPoint = [number, number];
type CoiMark = { center: CoiPoint; width: number; color: string; value: number };
export type CoiFeature = CoiMark & (
  { kind: 'attention' } |
  { kind: 'load'; stroke: number; liquidInset?: number } |
  { kind: 'sync'; stroke: number; handLength?: number; handStroke?: number } |
  { kind: 'interest'; eyeY: number; eyeOffset: number; eyeRadius: number; mouthY: number; stroke: number } |
  { kind: 'preference'; right: number; heightRatios: CoiPoint; stroke: number }
);
export interface CoiLobe { center: CoiPoint; radius: number; stroke: number }
export interface CoiSector {
  kind: CoiFeature['kind'];
  start: number;
  end: number;
  inner: number;
  outer: number;
  color: string;
}
export interface CoiHeatCell {
  start: number;
  end: number;
  inner: number;
  outer: number;
  intensity: number;
}
export interface CoiEye {
  center: CoiPoint;
  radius: number;
  color: string;
  sectors: CoiSector[];
  heat: CoiHeatCell[];
  wave: CoiPoint[];
  outline?: CoiLobe;
}
export type CoiVisData = { frame: CoiPoint } & (
  { mode: 'concept'; center: CoiPoint; width: number; duration: number; color: string; stroke: number } |
  { mode: 'features'; features: CoiFeature[]; lobes?: CoiLobe[]; lobeColor?: string } |
  { mode: 'eye'; eye: CoiEye }
);

const unit = (value: number) => Number.isFinite(value) ? Math.min(1,Math.max(0,value)) : 0;
export const coiRadius = (scale: number,duration: number) => scale*unit(duration);
export const coiLiquidLevel = (width: number,fill: number) => width*(.5-unit(fill));

export function coiAttention(width: number,ratio: number) {
  const height = Math.max(0,ratio)*width/2;
  return `${-width/2},${height} 0,${-height} ${width/2},${height}`;
}

export function coiHand(width: number,angle: number,length = .345*width): CoiPoint {
  const radians = angle*Math.PI/180;
  return [length*Math.cos(radians),length*Math.sin(radians)];
}

export function coiMouth(width: number,y: number,curvature: number) {
  return `M${-width/2},${y} Q0,${y+curvature*width*.55} ${width/2},${y}`;
}

export function coiLeaf(width: number,height: number) {
  const at=(x: number,y: number)=>`${x*width},${y*height}`;
  return {
    outline:`M0,0C${at(.10,-.21)} ${at(.03,-.58)} ${at(.29,-.78)}C${at(.46,-.94)} ${at(.72,-.88)} ${at(.98,-1)}Q${at(1.02,-1.02)} ${at(1,-.93)}C${at(.95,-.63)} ${at(.85,-.44)} ${at(.64,-.32)}C${at(.45,-.24)} ${at(.28,-.33)} ${at(.17,-.22)}Q${at(.09,-.15)} 0,0Z`,
    veins:`M0,0Q${at(.20,-.49)} ${at(.66,-.73)}M${at(.27,-.49)}Q${at(.51,-.54)} ${at(.76,-.44)}M${at(.44,-.60)}Q${at(.51,-.77)} ${at(.51,-.89)}M${at(.17,-.36)}Q${at(.20,-.49)} ${at(.15,-.61)}`,
  };
}

export const coiFeatureNames = {
  attention: 'Attention triangle aspect ratio',
  load: 'Cognitive load fill level',
  interest: 'Mouth curvature for interest',
  preference: 'Relative left blade length',
  sync: 'Synchronized pointer angle in degrees',
} as const;
