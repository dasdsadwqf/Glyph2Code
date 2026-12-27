export type WorkflowIo = 'material' | 'label';
export type WorkflowOperation = 'grow' | 'extract' | 'label' | 'comparison';
export type WorkflowEnvironment = 'vivo' | 'vitro' | 'silico';
export const alternativeShapes = ['trapezoid','triangle','rect','diamond','hexagon','pentagon','octagon'] as const;
export type WorkflowBasicShape = typeof alternativeShapes[number];
type Point = [number,number];
interface Common { scale:number; inset:number; viewport:[number,number,number,number] }
interface ParodyRecord { environment:WorkflowEnvironment; operation:string; materialLevel:string }
export type MaguireData = Common & (
  { kind:'io'; category:WorkflowIo; level:number }
  | { kind:'process'; operation:WorkflowOperation; environment:WorkflowEnvironment; cutout:number; level:number }
  | { kind:'alternative'; outline:string; environment:WorkflowEnvironment; shape:WorkflowBasicShape }
  | ({ kind:'alternative-source' } & ParodyRecord)
);

export function parodyEncoding({environment, operation, materialLevel}:ParodyRecord) {
  // MCDA Table I B supplies one observed state. The alternative palettes
  // from Maguire 2012 do not apply to this design.
  if (environment !== 'vitro') throw new RangeError('Unverified parody environment');
  if (operation !== 'combination') throw new RangeError('Unverified parody operation');
  if (materialLevel !== 'population') throw new RangeError('Unverified parody materialLevel');
  return {frame:'#404040', edge:'#00b0f0', symbol:'trapezoid'} as const;
}

export function parodyBadge(x:number, y:number, width:number, shoulder:number, tip:number, radius:number) {
  const right = x + width;
  return `M${x+radius} ${y}H${right-radius}A${radius} ${radius} 0 0 1 ${right} ${y+radius}V${shoulder}L${x+width/2} ${tip} ${x} ${shoulder}V${y+radius}A${radius} ${radius} 0 0 1 ${x+radius} ${y}Z`;
}

export const ioInk = (category:WorkflowIo) => category==='material'
  ? { stroke:'#81a32b', halo:true } : { stroke:'#be1e2d', halo:false };

export function processAppearance(environment:WorkflowEnvironment) {
  if (environment==='vitro') return {frame:'#404041',interior:'#fff'};
  if (environment==='silico') return {frame:'#fff',interior:'#fff'};
  return {frame:'#404041',interior:'#404041'};
}

const rings: Record<WorkflowOperation, Point[]> = {
  grow:[[108,252],[331,389]],
  extract:[[59,105],[121,169],[188,222],[240,421]],
  label:[[54,102],[120,242],[261,308],[324,377]],
  comparison:[[45,77],[103,255],[280,310],[333,382]],
};

export const operationRanges = (operation:WorkflowOperation) => rings[operation];

export const processOutline = (variant:'original'|'alternative') => variant==='original'
  ? 'M-34-54H34Q43-54 43-46V40L0 55L-43 40V-46Q-43-54-34-54Z'
  : 'M-30-44H30Q38-44 38-36V35L0 50L-38 35V-36Q-38-44-30-44Z';

const geometricSymbols: Record<WorkflowBasicShape,string> = {
  trapezoid:'M-13 -9H13L18 9H-18Z', triangle:'M0 -15 16 13H-16Z',
  rect:'M-14-14H14V14H-14Z', diamond:'M0 -18L18 0 0 18 -18 0Z',
  hexagon:'M-8-14H8L16 0 8 14H-8L-16 0Z', pentagon:'M0-16 15-5 9 14H-9L-15-5Z',
  octagon:'M-7-15H7L15-7V7L7 15H-7L-15 7V-7Z',
};

export const workflowSymbol = (shape:WorkflowBasicShape) => geometricSymbols[shape];

export function workflowBranches(inner:number, outer:number): Point[][] {
  const point = (r:number,a:number):Point => [r*Math.cos(a),r*Math.sin(a)];
  return Array.from({length:32},(_,i) => {
    const angle = i*Math.PI/16;
    const reach = outer-inner;
    const stem = [point(inner,angle),point(outer-reach*(i%3)*.092,angle)];
    const branch = (delta:number) => [point(inner+reach*.38,angle),point(inner+reach*.8,angle+delta),
      point(inner+reach*.94,angle+delta*1.03)];
    const twig = (delta:number) => [point(inner+reach*.71,angle),point(inner+reach*.98,angle+delta)];
    return [stem,branch(-.087),branch(.087),twig(-.047),twig(.047)];
  }).flat();
}
