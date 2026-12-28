export interface WindBarbStrokeOptics {
  readonly shaft: {readonly yOffset: number; readonly softness: number};
  readonly fullFeather: {readonly softness: number; readonly cap: 'butt' | 'round'};
}

export function validWindBarbStrokeOptics(optics: WindBarbStrokeOptics) {
  const {shaft, fullFeather} = optics;
  const blur = (v: number) => Number.isFinite(v) && v >= 0 && v <= 2;
  return !!shaft && !!fullFeather && Number.isFinite(shaft.yOffset) && Math.abs(shaft.yOffset) <= 2 &&
    blur(shaft.softness) && blur(fullFeather.softness) && ['butt', 'round'].includes(fullFeather.cap);
}

/** A supplemental native print profile for an independently calibrated shaft and full feather. */
export function applyWindBarbStrokeOptics(svg: SVGSVGElement, spec: WindBarbStrokeOptics) {
  const group = svg.querySelector('g[data-layer="barb"]');
  const filter = svg.querySelector('filter');
  const shaft = group?.querySelector('[data-layer="shaft"]');
  const feathers = group?.querySelectorAll('[data-layer="full-feather"]');
  if (!group || !filter || !shaft || feathers?.length !== 1 || group.children.length !== 2) {
    throw Error('Wind barb split print optics need a shaft and one full feather');
  }
  const feather = feathers[0];
  const duplicate = filter.cloneNode(true) as SVGFilterElement;
  duplicate.id += '-feather';
  const shaftBlur = filter.querySelector('feGaussianBlur');
  const featherBlur = duplicate.querySelector('feGaussianBlur');
  if (!shaftBlur || !featherBlur) throw Error('Wind barb split print filters unavailable');
  shaftBlur.setAttribute('stdDeviation', String(spec.shaft.softness));
  featherBlur.setAttribute('stdDeviation', String(spec.fullFeather.softness));
  group.removeAttribute('filter');
  shaft.setAttribute('filter', `url(#${filter.id})`);
  shaft.setAttribute('transform', `translate(0 ${spec.shaft.yOffset})`);
  feather.setAttribute('filter', `url(#${duplicate.id})`);
  feather.setAttribute('stroke-linecap', spec.fullFeather.cap);
  filter.after(duplicate);
}
