import { regionColors, type CityDiatom } from '../_shared/diatom-city.ts';

export type CityMeasures = Omit<CityDiatom,'variant'>;
export type Measure = Exclude<keyof CityMeasures,'name'>;
export type Channel = 'color'|'size'|'rotation'|'alpha'|'length'|'amplitude'|'frequency';
export type MarkShape = 'square'|'circle'|'triangle'|'cross'|'hex'|'star'|'hound'|'drop'|'wave';
export type Scaffold = 'vertical'|'horizontal'|'square'|'triangle'|'circle'|'hex'|'oct'|'spiral';
export interface VariantMark {
  shape:MarkShape; x:number; y:number; size:number; angle:number; fill:string; alpha:number;
  channels:Partial<Record<Measure,Channel>>;
  wave?:[number,number];
  pip?:[number,number];
  scoreSize?:readonly [baseRadius:number, radiusPerPoint:number];
}
export interface VariantDesign {
  scaffold: Scaffold;
  marks: VariantMark[];
  print?: {
    frame: string;
    scaffoldPath: string;
    crossPath: string;
  };
}
export interface DiatomVariantData {
  city: CityMeasures;
  figure: 1|3;
  sample: number;
  sourceProfile?: 'figure1-print';
}

export const nycValues:CityMeasures = {
  name:'New York City, NY',region:'northeast',area:1213,population:8537673,bike:65,transit:85,walk:89,
};
export const measureLabels: Record<Measure,string> = {
  region:'Region',area:'Area',population:'Population',bike:'Cycling',transit:'Public transit',walk:'Walking',
};
export const channelLabels: Record<Channel,string> = {
  color:'Color',size:'Size',rotation:'Rotation',alpha:'Opacity',length:'Waveform length',amplitude:'Amplitude',frequency:'Frequency',
};
const numericDomains={area:[214,1345],population:[385810,8537673],bike:[0,100],transit:[0,100],walk:[0,100]};
const clamp = (n:number,min:number,max:number) => Math.max(min,Math.min(max,n));

export function diatomMark(spec:VariantMark, city:CityMeasures) {
  const model={size:spec.size,angle:spec.angle,fill:spec.fill,alpha:spec.alpha,wave:[...(spec.wave??[3,2])] as [number,number]};
  for (const [key,channel] of Object.entries(spec.channels) as [Measure,Channel][]) {
    if (key==='region') {
      model.fill=regionColors[city.region];
      continue;
    }
    const [min,max]=numericDomains[key];
    const value=clamp(Number(city[key])||0,min,max);
    const delta=(value-nycValues[key])/(max-min);
    switch (channel) {
      case 'size': case 'length':
        model.size=channel==='size' && spec.scoreSize
          ? spec.scoreSize[0]+spec.scoreSize[1]*value
          : model.size*clamp(1+delta*.65,.25,1.8);
        break;
      case 'rotation': model.angle+=180*delta; break;
      case 'alpha': model.alpha=clamp(model.alpha+delta*.5,.14,.92); break;
      case 'amplitude': model.wave[0]=clamp(model.wave[0]*(1+delta*1.4),.65,18); break;
      case 'frequency': model.wave[1]=clamp(model.wave[1]+delta*2,.45,10); break;
    }
  }
  return model;
}

export const markPaths: Record<Exclude<MarkShape,'hex'|'star'|'wave'>,string> = {
  square:'M-1-1H1V1H-1Z', circle:'M0-1A1 1 0 1 1 0 1A1 1 0 1 1 0-1Z',
  triangle:'M0-1.17L1.04.89H-1.04Z',
  cross:'M-.31-1H.31V-.31H1V.31H.31V1H-.31V.31H-1V-.31H-.31Z',
  hound:'M-1.1-.28H-.6V-1L.35-.49 1.04-.49.74-.08H.36L1 1H.44L-.25.48H-.67L-.38 1H-.8L-1.2.2Z',
  drop:'M1.48 0C.4.13-.42 1-1 1C-1.67 1-1.67-1-1-1C-.42-1 .4-.13 1.48 0Z',
};

export function variantSpiral() {
  return Array.from({length:90},(_,i) => {
    const angle=i*Math.PI/29, r=1+i*.535;
    return `${72+r*Math.cos(angle)},${58+r*Math.sin(angle)}`;
  }).join(' ');
}
