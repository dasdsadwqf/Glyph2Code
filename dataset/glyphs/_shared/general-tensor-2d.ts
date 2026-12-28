type Vec = [number,number];

export interface GeneralTensor2dData {
  gamma: number;
  radial: number;
  orientation: number;
  section: 'disk' | 'chord' | 'diagonal' | 'diameter';
}

export interface TensorConstructionData {
  mode: 'ellipse' | 'saddle' | 'sharpened';
  heading: number;
  separation: number;
  first: number;
  second: number;
  controls?: [number,number];
}

type TensorOutline = {
  regime: 'line' | 'saddle' | 'definite' | 'ellipse';
  outline: Vec[];
  patches: { points: Vec[]; fill: string }[];
  fill: string;
};

const TAU = 2*Math.PI;
const STEPS = 40;
const PALETTE = [
  [231,76,76], [225,110,83], [222,145,90], [216,176,98],
  [212,212,105], [178,177,137], [144,144,168], [111,109,178],
  [83,91,168], [76,104,177], [71,133,148], [65,160,106],
  [70,182,73], [106,161,66], [146,132,70], [190,104,73],
];
const wrap = (angle: number) => (angle%TAU+TAU)%TAU;
const dot = (a: Vec,b: Vec) => a[0]*b[0]+a[1]*b[1];
const determinant = (a: Vec,b: Vec) => a[0]*b[1]-a[1]*b[0];
const multiply = ([x,y]: Vec,value: number): Vec => [x*value,y*value];

export function signedSingularValue(radial: number) {
  const x = Math.min(1,Math.max(0,Number.isFinite(radial) ? radial : .5))*2-1;
  return x/(1+Math.sqrt(Math.max(0,1-x*x)));
}

function color(angle: number) {
  const place = wrap(angle)*PALETTE.length/TAU;
  const index = Math.floor(place);
  const start = PALETTE[index%PALETTE.length], stop = PALETTE[(index+1)%PALETTE.length];
  return `rgb(${start.map((c,i) => Math.round(c+(stop[i]-c)*(place-index))).join(', ')})`;
}

function eigenvector(a: number,b: number,c: number,d: number,value: number): Vec {
  // Perpendicular to the better-conditioned row of T − λI.
  const row0: Vec = [a-value,b], row1: Vec = [c,d-value];
  const [x,y] = dot(row0,row0)>dot(row1,row1) ? row0 : row1;
  const length = Math.hypot(x,y);
  return length>0 ? [-y/length,x/length] : [1,0];
}

function rationalArc(start: Vec,stop: Vec,cosine: number,controlScale: number): Vec[] {
  const weight = Math.sqrt(Math.max(0,(1+cosine)/2));
  return Array.from({ length: STEPS+1 },(_,index) => {
    const t = index/STEPS;
    const a = (1-t)**2, b = 2*weight*(1-t)*t, c = t*t;
    const total = a+b+c;
    const control = controlScale*b;
    return [((a+control)*start[0]+(c+control)*stop[0])/total,
      ((a+control)*start[1]+(c+control)*stop[1])/total];
  });
}

export function constructionCurves(
  first: Vec, second: Vec, mode: TensorConstructionData['mode'], controls?: readonly [number,number],
  sharpenedControls?: readonly [number,number],
) {
  const arcControls = controls ?? (mode === 'sharpened' ? sharpenedControls : undefined);
  const points = [first,second,multiply(first,-1),multiply(second,-1)];
  return points.map((point,index) => {
    const next = points[(index+1)%4];
    const norm = Math.hypot(...point)*Math.hypot(...next);
    const cosine = norm>1e-9 ? Math.min(.999999,Math.max(-.999999,dot(point,next)/norm)) : 0;
    const ellipse = 1/(1+cosine);
    const visual = arcControls?.[index%2];
    const control = typeof visual==='number' && Number.isFinite(visual) ? Math.max(0,visual)
      : mode==='saddle' ? .5*Math.abs(cosine) : ellipse;
    // The Figure 2(b) construction uses the supplementary arc angle for its weight.
    return rationalArc(point,next,mode==='saddle' ? -cosine : cosine,control);
  });
}

export function generalTensor2d(gammaDegrees: number, radial: number, orientationDegrees = 0): TensorOutline {
  const gamma = wrap((Number(gammaDegrees)||0)*Math.PI/180);
  const orientation = wrap((Number(orientationDegrees)||0)*Math.PI/180);
  const rotate = ([x,y]: Vec,angle: number): Vec => [
    Math.cos(angle)*x-Math.sin(angle)*y, Math.sin(angle)*x+Math.cos(angle)*y,
  ];
  const q = signedSingularValue(radial);
  const fill = color(gamma);
  if (Math.abs(q)<1e-10) {
    return { regime:'line', outline:[rotate([-1,0],gamma+orientation),rotate([1,0],gamma+orientation)], patches:[], fill };
  }

  const c = Math.cos(gamma), s = Math.sin(gamma);
  const trace = c*(1+q);
  const discriminant = trace*trace-4*q;
  if (discriminant<=1e-9) {
    // T = R(γ) diag(1,q). The characteristic ellipse is its unit-circle image.
    const outline = Array.from({ length: 4*STEPS },(_,i) => {
      const a = TAU*i/(4*STEPS);
      return rotate([Math.cos(a),Math.abs(q)*Math.sin(a)],gamma+orientation);
    });
    return { regime:'ellipse', outline, patches:[], fill };
  }

  const difference = Math.sqrt(discriminant);
  const low = (trace-difference)/2, high = (trace+difference)/2;
  const vHigh = eigenvector(c,-s*q,s,c*q,high);
  const vLow = eigenvector(c,-s*q,s,c*q,low);
  const orientedLow = determinant(vLow,vHigh)<0 ? vLow : multiply(vLow,-1);
  const alpha = Math.acos(Math.min(1,Math.max(-1,dot(orientedLow,vHigh))));
  const vertices = [
    { endpoint: multiply(vLow,low), fill: color(Math.PI/2+alpha) },
    { endpoint: multiply(vHigh,high), fill: color(Math.PI/2-alpha) },
  ].flatMap(({ endpoint,fill: sector }) => [endpoint,multiply(endpoint,-1)].map((point) => ({
    point: rotate(point,orientation), fill:sector,
  }))).sort((first,second) => Math.atan2(first.point[1],first.point[0])-Math.atan2(second.point[1],second.point[0]));

  const saddle = q<0;
  const shorter = Math.min(Math.abs(low),Math.abs(high)), longer = Math.max(Math.abs(low),Math.abs(high));
  const ratio = shorter/longer;
  const transfer = 4*(ratio-.5)**3+.5;
  const sharpening = (1-Math.abs(s))*(1-transfer);
  const arcs = vertices.map(({ point },index) => {
    const next = vertices[(index+1)%4].point;
    const cosine = Math.min(1,Math.max(-1,dot(point,next)/(Math.hypot(...point)*Math.hypot(...next))));
    const scale = saddle ? .5*Math.abs(cosine) : sharpening*.5+(1-sharpening)/(1+cosine);
    return rationalArc(point,next,cosine,scale);
  });
  const outline = arcs.flatMap((arc) => arc.slice(0,-1));
  const patches = saddle ? vertices.map(({ fill: sector },index) => ({
    fill: sector,
    points: [...arcs[(index+3)%4].slice(STEPS/2,-1),...arcs[index].slice(0,STEPS/2+1),[0,0] as Vec],
  })) : [];
  return { regime:saddle?'saddle':'definite',outline,patches,fill };
}

export function tensorPath(points: readonly Vec[], close = true) {
  return points.map(([x,y],index) => `${index ? 'L' : 'M'} ${x.toFixed(6)} ${(-y).toFixed(6)}`).join(' ')+(close ? ' Z' : '');
}
