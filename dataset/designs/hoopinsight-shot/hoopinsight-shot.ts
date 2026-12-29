type Point = readonly [number, number];
type Variant = 'arrowhead' | 'needle';
type Direction = 'increase' | 'decrease';

type ShotCounts = {
  regionAttempts: number | null;
  allAttempts: number | null;
  madeTwo: number | null;
  madeThree: number | null;
};

type Context = {
  guides: readonly {points: readonly Point[]; width: number; round?: boolean}[];
  labels: readonly {text: string; baseline: Point; size: number; advance: number}[];
};

interface Display {
  frame: Point;
  anchor: Point;
  length: number;
  width: number;
  direction: Direction;
  fill: string;
  outlineWidth: number;
  bearing: number;
  tipRadius: number;
  context?: Context;
}

type Options = {differenceReference: number; averageReference: number; efficiencyReference: number};
export type HoopInsightInput =
  | {inputKind: 'display-proxy'; variant: Variant; sourceKey: string; record: null; display: Display}
  | {inputKind: 'record'; variant: Variant; record: {before: ShotCounts; after: ShotCounts}; options: Options};

const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const pair = (p: Point) => Array.isArray(p) && p.length === 2 && p.every(finite);
const unit = (n: number) => Math.max(0, Math.min(1, n));

function statistics(input: ShotCounts) {
  const {regionAttempts, allAttempts, madeTwo, madeThree} = input;
  if ([regionAttempts, allAttempts, madeTwo, madeThree].some(n => n !== null && (!Number.isSafeInteger(n) || n < 0)) ||
    regionAttempts !== null && (allAttempts !== null && regionAttempts > allAttempts ||
      (madeTwo ?? 0) + (madeThree ?? 0) > regionAttempts)) {
    throw new Error('Attempts and makes must be consistent nonnegative integers.');
  }
  return {
    frequency: regionAttempts !== null && allAttempts !== null && allAttempts > 0 ? regionAttempts / allAttempts : null,
    efficiency: regionAttempts !== null && regionAttempts > 0 && madeTwo !== null && madeThree !== null
      ? (madeTwo + 1.5 * madeThree) / regionAttempts : null,
  };
}

function efficiencyColor(delta: number | null, reference: number) {
  if (delta === null) return '#858586';
  const end = delta >= 0 ? [105,158,34] : [202,38,45];
  const t = unit(Math.abs(delta) / reference);
  return '#' + end.map(v => Math.round(255+(v-255)*t).toString(16).padStart(2,'0')).join('');
}

function readDisplay(variant: Variant, d: Display) {
  if (!pair(d.frame) || d.frame.some(n => n <= 0) || !pair(d.anchor) ||
    ![d.length,d.width,d.outlineWidth,d.bearing,d.tipRadius].every(finite) || d.length <= 0 || d.width <= 0 ||
    d.outlineWidth < 0 || d.tipRadius < 0 || !/^#[0-9a-f]{6}$/i.test(d.fill) ||
    !['increase','decrease'].includes(d.direction) ||
    variant === 'needle' && (d.bearing <= 0 || d.bearing >= 90 || d.tipRadius <= d.width/2 || d.tipRadius >= d.length)) {
    throw new Error('Invalid print dimensions, direction or color.');
  }
  if (d.context && (d.context.guides.some(g => !finite(g.width) || g.width <= 0 ||
    ![2,3].includes(g.points.length) || !g.points.every(pair)) ||
    d.context.labels.some(l => !pair(l.baseline) || !finite(l.size) || l.size <= 0 ||
      !finite(l.advance) || l.advance <= 0 || typeof l.text !== 'string'))) {
    throw new Error('Invalid caption position or size.');
  }
  return d;
}

function symbol(variant: Variant, d: Display) {
  const [x,y] = d.anchor;
  const hw = d.width/2;
  if (variant === 'arrowhead') {
    const apex = y + d.length * (d.direction === 'increase' ? -1 : 1);
    return `M ${x} ${apex} L ${x+hw} ${y} L ${x-hw} ${y} Z`;
  }
  const theta = (d.direction === 'increase' ? -d.bearing : d.bearing-180)*Math.PI/180;
  const u = Math.cos(theta), v = Math.sin(theta);
  const xy = (along: number, across: number) => `${x+u*along-v*across} ${y+v*along+u*across}`;
  const join = Math.sqrt(d.tipRadius*d.tipRadius-hw*hw);
  return `M ${xy(d.length,hw)} L ${xy(d.length,-hw)} L ${xy(join,-hw)} A ${d.tipRadius} ${d.tipRadius} 0 1 0 ${xy(join,hw)} Z`;
}

export function hoopInsightGeometry(input: HoopInsightInput) {
  const {variant} = input;
  if (variant !== 'arrowhead' && variant !== 'needle') throw new Error('Unknown shot comparison mark.');
  if (input.inputKind === 'display-proxy') {
    const d = readDisplay(variant,input.display);
    if (input.record !== null || !input.sourceKey) throw new Error('Retain unknown raw records for source observations.');
    return {...d, status:d.direction, bodyPath:symbol(variant,d), statistics:null, efficiencyKnown:null};
  }
  const options = input.options;
  if (![options.differenceReference,options.averageReference,options.efficiencyReference].every(n => finite(n) && n > 0) ||
    options.differenceReference > 1 || options.averageReference > 1 || options.efficiencyReference > 1.5) {
    throw new Error('Specify a positive shared reference scale.');
  }
  const before = statistics(input.record.before), after = statistics(input.record.after);
  const frequencyDelta = before.frequency === null || after.frequency === null ? null : after.frequency-before.frequency;
  const frequencyMean = before.frequency === null || after.frequency === null ? null : (after.frequency+before.frequency)/2;
  const efficiencyDelta = before.efficiency === null || after.efficiency === null ? null : after.efficiency-before.efficiency;
  const values = { before, after, frequencyDelta, frequencyMean, efficiencyDelta };
  const frame = [242,190] as const;
  const fill = efficiencyColor(efficiencyDelta,options.efficiencyReference);
  const common = {frame, fill, outlineWidth:.92, statistics:values, context:undefined, efficiencyKnown:efficiencyDelta !== null};
  if (frequencyDelta === null || frequencyMean === null || frequencyDelta === 0) {
    return {...common, status:frequencyDelta === 0 ? 'unchanged' : 'unknown', bodyPath:''};
  }
  const direction = frequencyDelta > 0 ? 'increase' : 'decrease';
  const length = 35 + 77*unit(Math.abs(frequencyDelta)/options.differenceReference);
  const width = 3 + 35*unit(frequencyMean/options.averageReference);
  const anchor:Point = [121, variant === 'arrowhead' && direction === 'decrease' ? 45 : 144];
  const bodyPath = symbol(variant,{frame,anchor,length,width,direction,fill,outlineWidth:.92,
    bearing:49.5,tipRadius:width*.858});
  return {...common,status:direction,bodyPath};
}
