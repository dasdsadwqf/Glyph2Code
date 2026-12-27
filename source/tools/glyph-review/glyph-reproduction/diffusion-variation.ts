export type DiffusionTexture = { mode: 'none' } |
  { mode: 'dots'; spacing: number; phase: [number, number]; radius: number } |
  { mode: 'noise'; period: number; seed: number;
    dark: { coverage: number; contrast: number }; light: { coverage: number; contrast: number } };

export interface DiffusionVariation {
  frame: [number, number];
  center: [number, number];
  axes: [number, number];
  rotation: number;
  corner: number;
  halo: number;
  orientation: number;
  coneRadius: number;
  coneCut: number;
  texture: DiffusionTexture;
}

export interface TensorFootprint {
  frame: [number, number, number, number];
  center: [number, number];
  axes: [number, number];
  corner: number;
  rotation: number;
}

export function tensorFootprint(data: TensorFootprint) {
  const [cx,cy] = data.center;
  const [w,h] = data.axes.map(value => Math.max(0, value)) as [number,number];
  return {x:cx-w,y:cy-h,width:2*w,height:2*h,rx:Math.min(w,h,Math.max(0,data.corner)),
    transform:`rotate(${data.rotation} ${cx} ${cy})`};
}

const clamp = (value: number, limit = 1) => Math.max(0, Math.min(limit, Number.isFinite(value) ? value : 0));
const coverage = (signedDistance: number) => clamp(.5 - signedDistance);
const interpolate = (a: number, b: number, t: number) => a + (b-a)*t;
const fade = (t: number) => t*t*t*(t*(6*t-15)+10);

function roundedBox(x: number, y: number, w: number, h: number, corner: number) {
  const u = Math.abs(x)-w+corner;
  const v = Math.abs(y)-h+corner;
  return Math.hypot(Math.max(u,0),Math.max(v,0)) + Math.min(Math.max(u,v),0) - corner;
}

function gradient(x: number, y: number, dx: number, dy: number, seed: number) {
  const n = Math.imul(x, 374761393)^Math.imul(y,668265263)^Math.imul(seed,1442695041);
  const g = Math.imul(n^(n>>>13),1274126177)>>>29;
  if (g<2) return g===0 ? dx : -dx;
  if (g<4) return g===2 ? dy : -dy;
  return ((g&1 ? dx : -dx) + (g&2 ? dy : -dy))*.7071067812;
}

function perlin(x: number, y: number, seed: number) {
  const u = Math.floor(x), v = Math.floor(y);
  const dx = x-u, dy = y-v;
  const a = interpolate(gradient(u,v,dx,dy,seed), gradient(u+1,v,dx-1,dy,seed), fade(dx));
  const b = interpolate(gradient(u,v+1,dx,dy-1,seed), gradient(u+1,v+1,dx-1,dy-1,seed), fade(dx));
  return interpolate(a,b,fade(dy));
}

function noiseLayers(texture: Extract<DiffusionTexture, { mode: 'noise' }>, data: DiffusionVariation, cs: number, sn: number) {
  const period = Math.max(2,texture.period);
  const [width,height] = data.frame;
  const [cx,cy] = data.center;
  const field = new Float32Array(width*height);
  const interior: number[] = [];
  for (let y=0; y<height; y++) {
    for (let x=0; x<width; x++) {
      const dx = x+.5-cx, dy = y+.5-cy;
      const u = dx*cs+dy*sn, v = -dx*sn+dy*cs;
      const z = perlin(u/period,v/period,texture.seed)+.27*perlin(2*u/period,2*v/period,texture.seed+997);
      field[y*width+x] = z;
      if (Math.abs(u)<52 && Math.abs(v)<23) interior.push(z);
    }
  }
  interior.sort((a,b)=>a-b);
  const cutoff = (p: number) => interior[Math.round(clamp(p)*(interior.length-1))] ?? 0;
  const dark = texture.dark.coverage>0 ? cutoff(texture.dark.coverage) : -Infinity;
  const light = texture.light.coverage>0 ? cutoff(1-texture.light.coverage) : Infinity;
  const softness = clamp(.014+.07*(texture.dark.coverage+texture.light.coverage));
  return (pixel: number) => {
    const z = field[pixel]!;
    return texture.light.contrast*clamp(.5+(z-light)/softness) - texture.dark.contrast*clamp(.5+(dark-z)/softness);
  };
}

function surfaceShade(u: number, v: number, distance: number) {
  const gaussian = (z: number) => Math.exp(-z*z);
  const upperBevel = 99*gaussian((v+34)/4.6);
  const highlight = 23*gaussian((v+25)/6);
  const endLighting = 14*gaussian((u+65)/12)-12*gaussian((u-72)/14);
  const edge = 33*gaussian((distance+1)/5);
  return 185+highlight-upperBevel+endLighting-edge;
}

function dots(x: number, y: number, spacing: number, phase: [number, number], radius: number) {
  const p = (x+y)*Math.SQRT1_2-phase[0];
  const q = (y-x)*Math.SQRT1_2-phase[1];
  return coverage(Math.hypot(p-spacing*Math.round(p/spacing),q-spacing*Math.round(q/spacing))-radius);
}

export function rasterizeDiffusion(data: DiffusionVariation) {
  const [width,height] = data.frame;
  const rgba = new Uint8ClampedArray(width*height*4);
  const [cx,cy] = data.center;
  const [w,h] = data.axes;
  const cs = Math.cos(data.rotation*Math.PI/180), sn = Math.sin(data.rotation*Math.PI/180);
  const haloScale = 1+clamp(data.halo,3);
  const fan = Math.tan(clamp(data.orientation,85)*Math.PI/180);
  const texture = data.texture;
  const noise = texture.mode==='noise' ? noiseLayers(texture,data,cs,sn) : undefined;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const offset = 4*(y*width+x);
      const dx = x+.5-cx, dy = y+.5-cy;
      const u = dx*cs+dy*sn, v = -dx*sn+dy*cs;
      const dist = roundedBox(u,v,w,h,data.corner);
      const body = coverage(dist);
      const halo = data.halo>0 ? coverage(haloScale*roundedBox(u/haloScale,v/haloScale,w,h,data.corner)) : 0;
      const r = Math.hypot(dx,dy);
      const sector = fan>0 ? coverage(Math.max(r-data.coneRadius,Math.abs(dx)-Math.abs(dy)*fan,data.coneCut-Math.abs(dy))) : 0;
      let alpha = halo;
      let red = 0, green = 0, blue = 0;

      const fanShade = clamp((Math.abs(dy)-data.coneCut)/(data.coneRadius-data.coneCut));
      const vr = interpolate(48,127,fanShade), vg = interpolate(44,119,fanShade), vb = interpolate(73,194,fanShade);
      if (dy<0 && sector>0) {
        red = vr*sector; green = vg*sector; blue = vb*sector;
        alpha += sector*(1-alpha);
      }
      if (body>0) {
        let tone = surfaceShade(u,v,dist);
        if (texture.mode==='dots' && texture.spacing>=3) {
          tone *= 1-dots(dx,dy,texture.spacing,texture.phase,texture.radius);
        } else if (noise) {
          tone += noise(y*width+x);
        }
        tone = clamp(tone,255);
        red = red*(1-body)+tone*body;
        green = green*(1-body)+tone*body;
        blue = blue*(1-body)+.806*tone*body;
        alpha += body*(1-alpha);
      }
      if (dy>=0 && sector>0) {
        red = red*(1-sector)+vr*sector;
        green = green*(1-sector)+vg*sector;
        blue = blue*(1-sector)+vb*sector;
        alpha += sector*(1-alpha);
      }
      if (alpha>0) {
        rgba[offset] = red/alpha;
        rgba[offset+1] = green/alpha;
        rgba[offset+2] = blue/alpha;
        rgba[offset+3] = 255*alpha;
      }
    }
  }
  return rgba;
}
