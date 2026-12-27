export interface RoseShapeValues {
  n: number;
  d: number;
  a: number;
  radius: number;
  rotation: number;
  alpha: number;
  scan?: { turns: number; fillRule: 'figure-5' } | { turns: number; depth: number; fillRule?: 'ranked' };
}

const TAU = 2*Math.PI;

function divisor(a: number,b: number): number {
  return b===0 ? a : divisor(b,a%b);
}

function path(points: [number, number][]) {
  return points.map(([x,y],i) => `${i?'L':'M'}${x.toFixed(3)},${y.toFixed(3)}`).join('')+'Z';
}

export function roseShapePaths(values: RoseShapeValues) {
  const numerator = Math.min(30,Math.max(1,Math.round(Number(values.n)||1)));
  const denominator = Math.min(30,Math.max(1,Math.round(Number(values.d)||1)));
  const gcd = divisor(numerator,denominator);
  const n = numerator/gcd, d = denominator/gcd;
  const a = Math.max(-1,Math.min(1,Number(values.a)||0));
  const publishedScan = values.scan?.fillRule === 'figure-5';
  if (publishedScan && ![0, .25, .75].includes(a)) {
    throw new RangeError('Figure 5 fill is verified for a = 0, 0.25, or 0.75');
  }
  const radius = Math.max(0,Number(values.radius)||0);
  if (!radius) return { outline: '', layers: [] };
  const phase = (Number(values.rotation)||0)*Math.PI/180;
  const radial = (theta: number) => radius*(a+(1-a)*Math.cos(n/d*theta));
  const polar = (angle: number,r: number): [number,number] => [Math.cos(angle)*r,Math.sin(angle)*r];
  const steps = Math.max(960,160*n,160*d);
  const outline = path(Array.from({ length: steps }, (_,i) => {
    const theta = i*TAU*d/steps;
    return polar(theta+phase,radial(theta));
  }));
  if (!(values.alpha>0) && !values.scan) return { outline,layers: [] };

  // Sweep each output ray across all turns of the signed polar curve.
  // A negative radius lands on the ray opposite the sampled parameter angle.
  const angles = Array.from({ length: 720 }, (_,i) => i*TAU/720);
  const branches = angles.map(angle => Array.from({length: d}, (_, turn) => {
    const theta = angle - phase + turn * TAU;
    return [radial(theta), -radial(theta - Math.PI)] as const;
  }));
  if (publishedScan) {
    const boundaries = branches.map(ray => {
      const direct = ray.map(([positive]) => positive);
      const folded = ray.map(([, negative]) => negative);
      const farDirect = Math.max(0, ...direct);
      const farFolded = Math.max(0, ...folded);
      const inner = a === 0 ? Math.min(farDirect, farFolded)
        : a === .25 ? farFolded : Math.max(0, Math.min(...direct));
      return [Math.max(farDirect, farFolded), inner];
    });
    return { outline, layers: [0, 1].map(level =>
      path(angles.map((angle, i) => polar(angle, boundaries[i]![level]!)))) };
  }
  const caps = branches.map(ray => {
    const radii: number[] = [];
    for (const pair of ray) {
      for (const r of pair) {
        if (r>.0001 && !radii.some(previous => Math.abs(previous-r)<.0001)) radii.push(r);
      }
    }
    return radii.sort((left,right) => right-left);
  });
  const depth = Math.max(...caps.map(values => values.length));
  const layers = Array.from({ length: depth }, (_,level) =>
    path(angles.map((angle,i) => polar(angle,caps[i][level]||0))));
  return { outline,layers };
}

export function roseScanClip(turns: number, limit: number) {
  const progress = Math.max(0,Math.min(1,Number(turns)||0));
  const reach = Math.SQRT2*limit+1;
  const steps = Math.max(2,Math.ceil(100*progress));
  return path([[0,0], ...Array.from({ length: steps+1 },(_,i): [number,number] => {
    const angle = -TAU*i*progress/steps;
    return [Math.cos(angle)*reach,Math.sin(angle)*reach];
  })]);
}
