type Point = readonly [number,number];
type Color = readonly [number,number,number];
type Rect = readonly [number,number,number,number];
type IntegratedDensity = 'constant' | 'l2-squared';

export type ParticleDensity = { kind:'naive' | IntegratedDensity } | {
  kind:'hollow';
  base:IntegratedDensity;
  cavityRatio:number;
  normalization:'full-volume' | 'visible-maximum';
};

interface Style {
  frame:Point;
  center:Point;
  background:string;
}

export type ParticleDensityInput = {
  inputKind:'record';
  record:{
    projectedRadius:number | null;
    maximumOpacity:number | null;
    color:Color;
    density:ParticleDensity;
  };
  layout:Style;
} | {
  inputKind:'display-proxy';
  sourceKey:string;
  record:null;
  display:Style & {
    radii:Point;
    matte:Rect;
    color:Color;
    opacityReference:number;
    density:ParticleDensity;
  };
};

// Chord integrals for a unit outer sphere at impact distance r (Staib et al. Eq. 14, 16).
function column(r:number,radius:number,model:IntegratedDensity) {
  const z=Math.sqrt(Math.max(0,(radius-r)*(radius+r)));
  return model==='constant' ? 2*z : 2*z*(r*r+z*z/3);
}

export function particleOpacity(r:number,alpha:number,density:ParticleDensity):number {
  if (!Number.isFinite(r) || r<0 || !Number.isFinite(alpha) || alpha<0 || alpha>1) {
    throw new RangeError('Expected a nonnegative impact distance and opacity in [0,1].');
  }
  const cavity=density.kind==='hollow' ? density.cavityRatio : 0;
  if (!Number.isFinite(cavity) || cavity<0 || cavity>=1) {
    throw new RangeError('The cavity ratio must be in [0,1).');
  }
  if (r>=1 || alpha===0) return 0;
  if (density.kind==='naive') return alpha;
  const base=density.kind==='hollow' ? density.base : density.kind;
  const fullPeak=base==='l2-squared' ? Math.SQRT1_2 : 0;
  const visiblePeak=Math.max(fullPeak,cavity);
  const depth=column(r,1,base)-column(r,cavity,base);
  const normalize=density.kind==='hollow' && density.normalization==='visible-maximum'
    ? column(visiblePeak,1,base) : column(fullPeak,1,base);
  return alpha===1 ? 1 : -Math.expm1(Math.log1p(-alpha)*depth/normalize);
}

function stopsFor(alpha:number,density:ParticleDensity) {
  if (density.kind==='naive') return [{offset:0,opacity:alpha},{offset:1,opacity:alpha}];
  const offsets=Array.from({length:33},(_,i)=>i/32);
  offsets.push(Math.SQRT1_2,.98,.99,.995,.999);
  if (density.kind==='hollow') {
    const c=density.cavityRatio;
    offsets.push(Math.max(0,c-.01),Math.max(0,c-.003),c,Math.min(1,c+.003));
  }
  return [...new Set(offsets)].sort((a,b)=>a-b).map(offset=>({offset,opacity:particleOpacity(offset,alpha,density)}));
}

export function particleDensityGeometry(data:ParticleDensityInput) {
  const source=data.inputKind==='display-proxy';
  const style=source ? data.display : data.layout;
  const record=source ? null : data.record;
  const radii:Point | null=source ? data.display.radii :
    record?.projectedRadius==null ? null : [record.projectedRadius,record.projectedRadius];
  const alpha=source ? data.display.opacityReference : record?.maximumOpacity;
  const density=source ? data.display.density : data.record.density;
  const color=source ? data.display.color : data.record.color;
  if (radii && radii.some(r=>!Number.isFinite(r)||r<0)) throw new RangeError('Expected nonnegative radii.');
  if (alpha != null && (!Number.isFinite(alpha) || alpha < 0 || alpha > 1)) {
    throw new RangeError('Expected opacity in [0,1].');
  }
  const sphere=!radii || radii.includes(0) || alpha==null ? null : {
    radii, color:`rgb(${color.join(',')})`, stops:stopsFor(alpha,density),
  };
  return { style, matte:source ? data.display.matte : null, sphere, density:density.kind };
}
