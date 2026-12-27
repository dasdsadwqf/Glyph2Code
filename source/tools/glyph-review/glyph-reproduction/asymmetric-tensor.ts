type Vec = [number,number];

export interface AsymmetricValues {
  dilation: number;
  stretch: number;
  rotation: number;
  orientation: number;
  style?: 'full' | 'shape' | 'rotation' | 'raw' | 'quasi';
}

const clamp = (x: number,min: number,max: number) => Math.min(max,Math.max(min,x));
const dot = (a: Vec,b: Vec) => a[0]*b[0]+a[1]*b[1];
const TAU = Math.PI*2;

export function asymmetricGeometry(values: AsymmetricValues) {
  const d0 = Number(values.dilation)||0;
  const s0 = Math.max(0,Number(values.stretch)||0);
  const r0 = Number(values.rotation)||0;
  const norm = Math.hypot(d0,s0,r0);
  const d = norm ? d0/norm : 0, s = norm ? s0/norm : 0, r = norm ? r0/norm : 0;
  const absR = Math.abs(r);
  const orientation = (Number(values.orientation)||0)*Math.PI/180;
  const signR = r<0 ? -1 : 1;
  const c = Math.cos(orientation), sin = Math.sin(orientation);
  const rotate = (x: number,y: number): Vec => [x*c-y*sin,x*sin+y*c];
  const orient = (x: number,y: number): Vec => rotate(x,signR*y);
  const complex = absR>s+1e-8;
  // Paper eqs. (39)–(45). Swapping the roles of S and |R| gives the
  // eigenvectors whose columns are the pseudoeigenvectors in the complex case.
  const stretch = Math.max(s,absR), turn = Math.min(s,absR);
  const delta = Math.sqrt(Math.max(0,stretch*stretch-turn*turn));
  const rawEigen1 = complex ? 1 : (d+delta)*Math.SQRT1_2;
  const rawEigen2 = complex ? 1 : (d-delta)*Math.SQRT1_2;
  const eigenNorm2 = rawEigen1**2+rawEigen2**2;
  const eigenNorm = Math.sqrt(eigenNorm2);
  const e1 = eigenNorm>1e-8 ? rawEigen1/eigenNorm : Math.SQRT1_2;
  const e2 = eigenNorm>1e-8 ? rawEigen2/eigenNorm : -Math.SQRT1_2;
  const eigenAngle = Math.PI/2-(stretch>1e-10 ? Math.asin(clamp(turn/stretch,0,1)) : 0);
  const detPrime = (d*d-stretch*stretch+turn*turn)/2;
  const desiredRatio = complex ? detPrime/(e1*e2) : eigenNorm2;
  const angle = values.style==='raw' ? eigenAngle : Math.max(eigenAngle,Math.asin(clamp(desiredRatio,0,1)));
  const q1 = Math.PI/4-angle/2, q2 = Math.PI/4+angle/2;
  const exponent = complex ? 1 : s>Math.SQRT1_2+1e-8
    ? 4-2*Math.SQRT2*Math.abs(d) : Math.max(0,1-Math.SQRT2*(s-absR));
  const power = (value: number) => Math.abs(value)<1e-12 ? 0 : Math.sign(value)*Math.abs(value)**exponent;
  const outline = Array.from({ length: 480 },(_,i) => {
    const theta = i*TAU/480;
    const x = e1*power(Math.cos(theta))*norm;
    const y = e2*power(Math.sin(theta))*norm;
    return orient(x*Math.cos(q1)+y*Math.cos(q2),x*Math.sin(q1)+y*Math.sin(q2));
  });
  const highStretch = s<=Math.SQRT1_2 ? s/Math.SQRT1_2 : (1-s)/(1-Math.SQRT1_2);
  const halo = values.style && values.style!=='full' ? 0 : norm*(.01+.105*clamp(highStretch,0,1));
  return { d,s,r,norm,angle,orientation,outline,halo };
}

export function asymmetricDisplayScale(values: AsymmetricValues, pixels: readonly [number,number], unitPixels: number) {
  const { outline,halo } = asymmetricGeometry(values);
  const spans = ([0,1] as const).map(axis => {
    const coords = outline.map(point => point[axis]);
    return Math.max(...coords)-Math.min(...coords)+2*halo;
  });
  const longest = spans[0]>=spans[1] ? 0 : 1;
  return clamp(pixels[longest]/(unitPixels*spans[longest]),.89,1.36);
}

// D65 CIELAB to sRGB. Clipping at the display gamut is applied last.
function lab(l: number,a: number,b: number): [number,number,number] {
  const f = (t: number) => t>6/29 ? t**3 : (t-4/29)*3*(6/29)**2;
  const y = (l+16)/116;
  const x = .95047*f(y+a/500);
  const z = 1.08883*f(y-b/200);
  const yy = f(y);
  const gamma = (v: number) => 255*clamp(v<=.0031308 ? 12.92*v : 1.055*v**(1/2.4)-.055,0,1);
  return [gamma(3.24045*x-1.53714*yy-.49853*z),gamma(-.96927*x+1.87601*yy+.04156*z),
    gamma(.05564*x-.20403*yy+1.05723*z)];
}

export function paintAsymmetric(canvas: HTMLCanvasElement, values: AsymmetricValues, displayScale = 1,options:{rampGain?:number}={}) {
  const context = canvas.getContext('2d',{ willReadFrequently: true });
  if (!context) return;
  const center = canvas.width/2;
  const geometry = asymmetricGeometry(values);
  context.clearRect(0,0,canvas.width,canvas.height);
  if (!geometry.norm) return;
  const extent = Math.max(...geometry.outline.map(([x,y])=>Math.max(Math.abs(x),Math.abs(y))))+geometry.halo;
  const scale = center/Math.max(1.35,extent*displayScale+.045)*displayScale;

  const outline = new Path2D();
  geometry.outline.forEach(([x,y],i) => {
    if (i) outline.lineTo(center+x*scale,center-y*scale);
    else outline.moveTo(center+x*scale,center-y*scale);
  });
  outline.closePath();
  // Two channels represent the body and the halo with antialiased boundaries.
  context.lineJoin = 'round';
  if (geometry.halo>0) {
    context.lineWidth = geometry.halo*scale*2;
    context.strokeStyle = '#f00';
    context.stroke(outline);
  }
  context.fillStyle = '#0f0';
  context.fill(outline);
  const image = context.getImageData(0,0,canvas.width,canvas.height);
  const { d,s,r,orientation,norm,halo } = geometry;
  const rampStrength = !values.style || values.style==='full' || values.style==='rotation' ? 545*(options.rampGain??1) : 0;
  const c = Math.cos(orientation), si = Math.sin(orientation);
  const sectorPhase = orientation+(s>1e-8 ? Math.PI/4 : 0);
  const applyTensor = ([x,y]: Vec): Vec => {
    const u = c*x+si*y, v = -si*x+c*y;
    const tx = ((d+s)*u-r*v)*Math.SQRT1_2;
    const ty = (r*u+(d-s)*v)*Math.SQRT1_2;
    return [c*tx-si*ty,si*tx+c*ty];
  };
  const pixel = (k: number): Vec => [(k%canvas.width+.5-center)/scale/norm,
    (center-Math.floor(k/canvas.width)-.5)/scale/norm];
  const sector = (p: Vec) => Math.floor(((Math.atan2(p[1],p[0])-sectorPhase+2*TAU)%TAU)/(Math.PI/2));
  const sums = Array.from({ length: 4 },() => ({x:0,y:0,count:0}));
  const bytes = image.data;
  for (let offset=0;offset<bytes.length;offset+=4) {
    if (!(bytes[offset+3]>230 && bytes[offset+1]>240)) continue;
    const p = pixel(offset/4);
    const sum = sums[sector(p)];
    sum.x += p[0]; sum.y += p[1]; sum.count++;
  }
  const ramps = sums.map(({ x,y,count },i) => {
    const phase = sectorPhase+(i+.5)*Math.PI/2;
    const c: Vec = count ? [x/count,y/count] : [.35*Math.cos(phase),.35*Math.sin(phase)];
    const tc = applyTensor(c);
    const radial = dot(c,tc)/Math.max(1e-8,dot(c,c));
    const tangent: Vec = [tc[0]-radial*c[0],tc[1]-radial*c[1]];
    return { c,tc,tangent };
  });
  for (let offset=0;offset<bytes.length;offset+=4) {
    if (!bytes[offset+3]) continue;
    const body = bytes[offset+1]/255;
    const p = pixel(offset/4);
    const { c,tc,tangent } = ramps[sector(p)];
    const contraction = clamp(Math.SQRT2*dot(p,applyTensor(p))/Math.max(1e-8,dot(p,p)),-1,1);
    const delta: Vec = [p[0]-c[0],p[1]-c[1]];
    const l = clamp(73.5-3.3*(1-Math.abs(contraction))+rampStrength*dot(delta,tangent),0,100);
    const haloL = clamp(73+450*dot(delta,tc),3,100);
    const alphaHalo = clamp((halo/norm-.01)*17,.12,1);
    const rgb = lab(l,(contraction>=0 ? 12.9 : 3.2)*contraction,
      (contraction>=0 ? 34.8 : 37.8)*contraction);
    const border = lab(100+(haloL-100)*alphaHalo,0,0);
    for (let channel=0;channel<3;channel++) {
      bytes[offset+channel] = Math.round(body*rgb[channel]+(1-body)*border[channel]);
    }
  }
  context.putImageData(image,0,0);
  return scale;
}

export {lab as labToSrgb};
