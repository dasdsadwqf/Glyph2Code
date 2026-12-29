import palette from './particle-scale.json' with { type:'json' };

type Pair = readonly [number, number];
export type ParticleTargetObservedIndex = 0 | 1 | 2 | 3 | 4 | 5;
export type ParticleTargetObservationOverrides = Partial<Record<ParticleTargetObservedIndex, number>>;

export interface ParticleTargetObservation {
  frame: Pair;
  center: Pair;
  nativeScale: Pair;
  imageRight: number;
  radiusScale: number;
  blur: number;
  normalizedCounts: readonly (number|null)[];
}

const pair = (value: unknown): value is Pair =>
  Array.isArray(value) && value.length===2 && value.every(Number.isFinite);
const unit = (value: unknown): value is number =>
  typeof value==='number' && Number.isFinite(value) && value>=0 && value<=1;

export function particleTargetFill(index: number, input: number) {
  const ramp=palette.palettes[index];
  const value=Number.isFinite(input)?Math.min(1,Math.max(0,input)):0;
  const end=palette.positions.findIndex((stop,j)=>j>0&&value<=stop);
  const start=end-1;
  const t=(value-palette.positions[start])/(palette.positions[end]-palette.positions[start]);
  const channels=ramp[start].map((channel,j)=>Math.round(channel+(ramp[end][j]-channel)*t));
  return `rgb(${channels.join(', ')})`;
}

function circle(radius: number) {
  return `M ${-radius} 0 A ${radius} ${radius} 0 1 0 ${radius} 0 A ${radius} ${radius} 0 1 0 ${-radius} 0 Z`;
}

export function particleTargetObservationGeometry(
  data: ParticleTargetObservation,
  overrides: ParticleTargetObservationOverrides = {},
) {
  if (!data || !pair(data.frame) || !pair(data.center) || !pair(data.nativeScale) ||
      data.frame.some(v=>v<=0||v>4096) || data.nativeScale.some(v=>v<=0||v>64) ||
      !Number.isFinite(data.imageRight) || data.imageRight<=0 || data.imageRight>data.frame[0] ||
      !Number.isFinite(data.radiusScale) || data.radiusScale<=0 || data.radiusScale>4 ||
      !Number.isFinite(data.blur) || data.blur<0 || data.blur>8 ||
      !Array.isArray(data.normalizedCounts) || data.normalizedCounts.length!==6 ||
      data.normalizedCounts.filter(v=>v===null||unit(v)).length!==6) {
    throw new Error('Visible bands require a valid canvas, registration and six inputs in 0–1 or unknown');
  }
  const counts = [...data.normalizedCounts];
  for (const [key,value] of Object.entries(overrides)) {
    const index=Number(key);
    if (!Number.isInteger(index) || String(index)!==key || index<0 || index>=counts.length) {
      throw new Error('Cannot locate particle size bin');
    }
    if (counts[index]===null) throw new Error('Cannot edit particle sizes of unknown origin');
    if (!unit(value)) throw new Error('Known particle size levels require inputs in 0–1');
    counts[index]=value;
  }
  const known=palette.sizes.flatMap((size,index)=>{
    const value=counts[index];
    if (value===null) return [];
    const radius=palette.radii[index]*data.radiusScale;
    const innerRadius=(palette.radii[index-1]??0)*data.radiusScale;
    const path=innerRadius===0?circle(radius):`${circle(radius)} ${circle(innerRadius)}`;
    return [{size,index,radius,innerRadius,path,fill:particleTargetFill(index,value)}];
  }).reverse();
  const [cx,cy]=data.center;
  const [sx,sy]=data.nativeScale;
  return {
    frame:data.frame,
    imageRight:data.imageRight,
    blur:data.blur,
    transform:`translate(${cx} ${cy}) scale(${sx} ${sy})`,
    rings:known,
    unknownSizes:palette.sizes.filter((_,i)=>counts[i]===null),
  };
}
