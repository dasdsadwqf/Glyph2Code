type Point = readonly [number, number];
type Triplet = readonly [number, number, number];
export type SeedingClassification = 'node' | 'node-saddle' | 'spiral-saddle' | 'spiral';
export type ConeProfile = {
  tipY: number;
  baseY: number;
  radius: number;
  capDepth: number;
  shading: 'light-right' | 'light-left' | 'shadow';
  showCap?: boolean;
};

type SphereLobe = {direction: Triplet; power: number; rgb: Triplet};
type SphereMaterial = {ambient: Triplet; diffuse: SphereLobe; highlight: SphereLobe};
type SphereLayer = {path: string; fill: string};
type SpherePaint = {ambient: string; diffuse: SphereLayer[]; highlight: SphereLayer[]};

interface TemplateProjection {
  classification: SeedingClassification;
  center: Point;
  angle: number;
  sphereRadius: number | null;
  cones: readonly ConeProfile[];
  sphereMaterial?: SphereMaterial;
}

export type SeedingTemplateInput={frame: Point} & (
  {inputKind:'record';record: {
    classification: SeedingClassification;
    realEigenvalue: number | null;
    eigenAxisDegrees: number | null;
    unitsPerMagnitude: number;
  }} |
  {inputKind:'display-proxy';record:null;display:TemplateProjection}
);

export function seedingConeOutline(cone: ConeProfile) {
  const { tipY, baseY, radius, capDepth } = cone;
  const sweep = tipY < baseY ? 0 : 1;
  return ['M',0,tipY,'L',-radius,baseY,'A',radius,capDepth,0,0,sweep,radius,baseY,'Z'].join(' ');
}

function validColor(values: Triplet) {
  return Array.isArray(values) && values.length === 3 &&
    values.every(value => Number.isFinite(value) && value >= 0 && value <= 255);
}

function sphereColor(values: readonly number[]) {
  return '#' + values.map(value => Math.min(255, Math.round(value)).toString(16).padStart(2, '0')).join('');
}

function sphereCap(direction: Triplet, level: number) {
  const [a,b,c] = direction;
  const horizontal = Math.hypot(a,b);
  const [x,y] = horizontal ? [a/horizontal,b/horizontal] : [1,0];
  const radius = Math.sqrt(1-level*level);
  const point = (angle: number) => [
    level*a+radius*(-y*Math.cos(angle)-c*x*Math.sin(angle)),
    level*b+radius*(x*Math.cos(angle)-c*y*Math.sin(angle)),
  ].map(value => value.toFixed(5)).join(' ');
  const rotate = Math.atan2(x,-y)*180/Math.PI;
  const ellipse = `A ${radius.toFixed(5)} ${(radius*c).toFixed(5)} ${rotate.toFixed(5)}`;
  const limb = -level*c/(radius*horizontal);
  if (limb <= -1) {
    // Each pair of half-arcs closes one fully visible projected light contour.
    return `M ${point(0)} ${ellipse} 0 1 ${point(Math.PI)} ${ellipse} 0 1 ${point(0)} Z`;
  }
  const start = Math.asin(limb);
  // One projected isophote ellipse arc and one silhouette arc of the unit sphere.
  return `M ${point(start)} ${ellipse} 1 1 ${point(Math.PI-start)} A 1 1 0 0 1 ${point(start)} Z`;
}

function sphereLobeLayers(lobe: SphereLobe, base: Triplet, steps: number): SphereLayer[] {
  const { direction, power, rgb } = lobe;
  if (!Array.isArray(direction) || direction.length !== 3 || !direction.every(Number.isFinite) ||
      Math.abs(Math.hypot(...direction)-1) > .002 || direction[2] <= 0 ||
      !Number.isFinite(power) || power < .1 || power > 150 || !validColor(rgb)) {
    throw new RangeError('Invalid sphere lobe');
  }
  return Array.from({length:steps}, (_,index) => {
    const level = ((index+.5)/steps)**(1/power);
    const fill = sphereColor(base.map((offset,channel) => offset+rgb[channel]*(index+1)/steps));
    return {path:sphereCap(direction,level),fill};
  });
}

function sphereAppearance(material: SphereMaterial): SpherePaint {
  if (!validColor(material.ambient)) throw new RangeError('Invalid sphere ambient color');
  return {ambient:sphereColor(material.ambient),
    diffuse:sphereLobeLayers(material.diffuse,material.ambient,24),
    highlight:sphereLobeLayers(material.highlight,[0,0,0],16)};
}

export function streamlineSeedingTemplateGeometry(data: SeedingTemplateInput):
  TemplateProjection & {frame: Point; scientificMagnitude: number | null; spherePaint?: SpherePaint} {
  const { frame }=data;
  if (frame.length!==2 || frame.some(n=>!Number.isFinite(n)||n<12||n>8192)) throw new RangeError('Invalid seeding template frame');
  if (data.inputKind==='display-proxy') {
    if (data.record!==null) throw new RangeError('The printed display cannot attest the original eigenvalue');
    const result = {...data.display,frame,scientificMagnitude:null};
    const {sphereMaterial,sphereRadius} = data.display;
    if (!sphereMaterial) return result;
    if (data.display.classification!=='node' || sphereRadius===null || !Number.isFinite(sphereRadius) || sphereRadius<=0) {
      throw new RangeError('Sphere material requires a visible node sphere');
    }
    return {...result,spherePaint:sphereAppearance(sphereMaterial)};
  }
  if (data.inputKind!=='record') throw new RangeError('Invalid seeding input type');
  const {classification,realEigenvalue,eigenAxisDegrees,unitsPerMagnitude}=data.record;
  if (!['node','node-saddle','spiral-saddle','spiral'].includes(classification))
    throw new RangeError('Invalid critical point class');
  if (realEigenvalue!==null && !Number.isFinite(realEigenvalue)) throw new RangeError('Invalid real eigenvalue');
  if (eigenAxisDegrees!==null && !Number.isFinite(eigenAxisDegrees)) throw new RangeError('Invalid projected eigenaxis orientation');
  if (!Number.isFinite(unitsPerMagnitude) || unitsPerMagnitude<=0) throw new RangeError('Invalid eigenvalue scale');
  const center:Point=[frame[0]/2,frame[1]/2];
  const magnitude=realEigenvalue===null ? null : Math.abs(realEigenvalue);
  const extent=magnitude===null ? null : magnitude*unitsPerMagnitude;
  if (extent!==null && (!Number.isFinite(extent) || extent>8192)) throw new RangeError('Invalid projected eigenvalue size');
  const result={classification,center,frame,angle:eigenAxisDegrees??0,scientificMagnitude:magnitude,
    sphereRadius:null as number|null,cones:[] as ConeProfile[]};
  if (!extent) return result;
  if (classification==='node') return {...result,sphereRadius:extent};
  if (eigenAxisDegrees===null) return result;
  const inward=classification==='spiral';
  const tip=inward ? extent*.07 : extent*1.8;
  const base=inward ? extent*1.8 : extent*.11;
  const profile={radius:extent*.86,capDepth:extent*.18};
  return {...result,cones:[
    {...profile,tipY:-tip,baseY:-base,shading:inward?'light-left':'light-right',showCap:inward},
    {...profile,tipY:tip,baseY:base,shading:inward?'light-right':'shadow',showCap:!inward},
  ] satisfies ConeProfile[]};
}

export function streamlineSeedingViewport(model: ReturnType<typeof streamlineSeedingTemplateGeometry>) {
  const [cx, cy] = model.center;
  let left = 0, top = 0, right = model.frame[0], bottom = model.frame[1];
  const radians = model.angle * Math.PI / 180;
  const cos = Math.cos(radians), sin = Math.sin(radians);
  function include(x: number, y: number, dx: number, dy: number) {
    left = Math.min(left, Math.floor(x - dx - 1));
    top = Math.min(top, Math.floor(y - dy - 1));
    right = Math.max(right, Math.ceil(x + dx + 1));
    bottom = Math.max(bottom, Math.ceil(y + dy + 1));
  }
  if (model.sphereRadius !== null) include(cx, cy, model.sphereRadius, model.sphereRadius);
  for (const cone of model.cones) {
    include(cx - cone.tipY * sin, cy + cone.tipY * cos, 0, 0);
    include(cx - cone.baseY * sin, cy + cone.baseY * cos,
      Math.hypot(cone.radius * cos, cone.capDepth * sin),
      Math.hypot(cone.radius * sin, cone.capDepth * cos));
  }
  return [left, top, right - left, bottom - top] as const;
}
