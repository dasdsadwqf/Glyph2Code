export type Pair=[number,number];
export interface LearnerInput {
  submissions:number;
  solved:number|null;
  hardShare:number;
  delay:number;
  activity:number;
  variety:number;
}
interface Base {
  panel:string;
  reference:[number,number,number,number];
  atlasSize:Pair;
  center:Pair;
}
export type SeqDynamicsData=Base & (
  LearnerInput & { mode:'learner'|'split'; radiusUnit:number; innerOpacity:number; arcWidth:number;
                   ink:'figure'|'system'; solvedHardShare?:number }
  | { mode:'radar'|'coop'; radius:Pair; series:{label:string; values:number[]}[] }
);
const clamp=(value:number)=>Number.isFinite(value)?Math.min(1,Math.max(0,value)):0;
const positive=(value:number)=>Number.isFinite(value)?Math.max(0,value):0;

export function learnerGeometry(input:LearnerInput, radiusUnit:number) {
  const radius=Math.sqrt(positive(input.submissions))*radiusUnit;
  const innerRadius=Math.min(radius,Math.sqrt(positive(input.solved ?? 0))*radiusUnit);
  return { radius,innerRadius,start:-90+360*clamp(input.delay),angle:360*clamp(input.hardShare),
    activeAngle:360*clamp(input.activity) };
}

export function splitViewport(
  data: { reference: readonly [number, number, number, number]; center: Readonly<Pair>;
          arcWidth: number; solvedHardShare?: number },
  geometry: ReturnType<typeof learnerGeometry>,
) {
  const [cx, cy] = data.center;
  let left = 0;
  let top = 0;
  let [, , right, bottom] = data.reference;
  function includeArc(radius: number, start: number, sweep: number, pad: number) {
    const end = start + sweep;
    const boundary = [start, end];
    for (let angle = Math.ceil(start / 90) * 90; angle < end; angle += 90) boundary.push(angle);
    for (const angle of boundary) {
      const radians = angle * Math.PI / 180;
      const x = cx + radius * Math.cos(radians);
      const y = cy + radius * Math.sin(radians);
      left = Math.min(left, x - pad);
      top = Math.min(top, y - pad);
      right = Math.max(right, x + pad);
      bottom = Math.max(bottom, y + pad);
    }
  }
  const { radius, innerRadius, start, angle, activeAngle } = geometry;
  includeArc(radius, -90, 180, .75);
  includeArc(innerRadius, 90, 180, .75);
  if (angle > 0) includeArc(radius, start, Math.max(.01, Math.min(180, angle)), .75);
  if (data.solvedHardShare) {
    const sweep = data.solvedHardShare * 180;
    includeArc(innerRadius, 270 - sweep, Math.max(.01, sweep), .75);
  }
  if (activeAngle > 0) {
    const halfStroke = radius * data.arcWidth / 2;
    includeArc(radius + halfStroke, -90, Math.min(359.99, activeAngle), halfStroke);
  }
  return [left, top, right - left, bottom - top];
}

const figurePalette=['#b5decf','#a4d6dd','#86d0e7','#73c1dd','#6dadcc','#6799bf','#6884b8','#5e66a4'];
const systemPalette=['#9eddd7','#85d2df','#75c6df','#6fbddd','#5fb6d9','#58a1c9','#4d8ec0','#4b73af'];
export function learnerColor(variety:number, ink:'figure'|'system') {
  const i=Number.isFinite(variety)?Math.min(7,Math.max(0,Math.round(variety)-1)):0;
  return (ink==='figure'?figurePalette:systemPalette)[i];
}

export function projectHex(values:number[], rx:number, ry:number, phase:number):Pair[] {
  return values.map((value,i)=>{
    const angle=(phase+i*60)*Math.PI/180;
    const f=clamp(value);
    return [+(Math.sin(angle)*rx*Math.sqrt(3)/2*f).toFixed(6),+(-Math.cos(angle)*ry*f||0).toFixed(6)];
  });
}
