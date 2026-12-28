import { normalizedTensorAxes, tensorCamera } from './general-tensor-3d.ts';
import { projectSurface, surface, type Vec3 } from './tensor.ts';

export type TenderScheme = 'individual-dual' | 'individual-single' | 'difference-dual' | 'difference-single';
export interface TenderData {
  first: [number, number, number];
  second: [number, number, number];
  firstScale: number;
  secondScale: number;
  scheme: TenderScheme;
  yaw: number;
  pitch: number;
  roll: number;
  phase: 0 | 1;
}

export interface TenderOrientationData {
  firstFa: number;
  secondFa: number;
  rotation: number;
}

// Sampled at evenly spaced positions on the published Figure 4 legends.
const blue: Vec3[] = [[188,181,216],[158,152,206],[132,125,203],[98,99,199],[62,77,192]];
const red: Vec3[] = [[222,177,173],[212,140,132],[203,104,98],[190,63,62],[179,12,40]];
const violet: Vec3[] = [[250,249,253],[206,185,222],[160,125,188],[110,66,154],[68,5,127]];
const clamp = (value: number, low: number, high: number) =>
  Number.isFinite(value) ? Math.min(high, Math.max(low, value)) : low;

function ramp(colors: Vec3[], value: number): Vec3 {
  const p = clamp(value,0,1)*(colors.length-1);
  const index = Math.min(colors.length-2,Math.floor(p));
  const t = p-index;
  const blend = (c: 0 | 1 | 2) => colors[index][c]*(1-t)+colors[index+1][c]*t;
  return [blend(0),blend(1),blend(2)];
}

export function tenderMaterials(data: TenderData) {
  const a = clamp(data.firstScale,0,100);
  const b = clamp(data.secondScale,0,100);
  const single = data.scheme.endsWith('single');
  const values = data.scheme.startsWith('difference')
    ? [Math.abs(a-b)/.0889, Math.abs(a-b)/.0889]
    : [(a-.918)/.172, (b-.918)/.172];
  return values.map((value, member) => ({
    base: ramp(single ? violet : member ? red : blue,value),
    halo: single ? (member ? '#b30929' : '#3743a7') : undefined,
  }));
}

function tensorPart(eigenvalues: Vec3) {
  const ordered = [...eigenvalues].map(x => clamp(x,0,100)).sort((a,b) => b-a) as [number,number,number];
  const major = ordered[0] || 1;
  const middle = ordered[1]/major;
  const minor = ordered[2]/major;
  const linear = (1-middle) > (middle-minor);
  // The positive sector of Schultz–Kindlmann's shape map has two
  // triangles. Interpolation gives these two exponent pairs directly.
  const alpha = linear ? 1-middle+minor : middle;
  const beta = linear ? middle : 1-middle+minor;
  const axes = normalizedTensorAxes(ordered);
  return surface(alpha**1.2977,beta**1.2977).map(face => face.map(vertex => {
    const [x,y,z] = linear ? vertex : [vertex[1],vertex[2],vertex[0]];
    return [
      x*Math.max(.01418,axes[0]), y*Math.max(.01418,axes[1]), z*Math.max(.01418,axes[2]),
    ] satisfies Vec3;
  }));
}

const dimensions = [0,1,2] as const;
const light: Vec3 = [-.36,.5,.79];
type Camera = (point: Vec3) => Vec3;

function faceOctant(face: Vec3[]) {
  return dimensions.map(axis => face.reduce((sum, v) => sum+v[axis],0)>=0 ? 1 : -1);
}

function cutFaces(faces: Vec3[][], octant: readonly number[], view: Camera) {
  const origin: Vec3 = [0,0,0];
  return dimensions.flatMap(axis => {
    const normal = view(dimensions.map(i => i===axis ? -octant[axis] : 0) as [number,number,number]);
    if (normal[2]<=1e-8) return [];
    const [a,b] = dimensions.filter(index => index!==axis);
    const vertices = new Map<string, Vec3>();
    for (const vertex of faces.flat()) {
      if (Math.abs(vertex[axis])<1e-9) vertices.set(vertex.map(v => v.toFixed(8)).join(','),vertex);
    }
    const rim = [...vertices.values()].sort((p,q) =>
      Math.atan2(Math.abs(p[b]),Math.abs(p[a]))-Math.atan2(Math.abs(q[b]),Math.abs(q[a])));
    const shade = Math.round(49+144*Math.max(0,normal[0]*light[0]+normal[1]*light[1]+normal[2]*light[2]));
    const scaled = (v: Vec3, scale: number): Vec3 => [v[0]*scale,v[1]*scale,v[2]*scale];
    return rim.slice(1).flatMap((current,i) => Array.from({length:4},(_,j) => {
      const inner = j/4, outer = (j+1)/4, prev = rim[i];
      const face = j===0 ? [origin,scaled(prev,outer),scaled(current,outer)]
        : [scaled(prev,inner),scaled(prev,outer),scaled(current,outer),scaled(current,inner)];
      const coords = face.map(view);
      return {
        points: coords.map(v => `${(v[0]*44).toFixed(3)},${(-v[1]*44).toFixed(3)}`).join(' '),
        depth: coords.reduce((sum,v) => sum+v[2],0)/coords.length, shade,
      };
    }));
  });
}

export function tenderMesh(data: TenderData) {
  const view = tensorCamera(data.yaw,data.pitch,data.roll);
  return [data.first,data.second].flatMap((values, member) => {
    const octants = new Map<string,{ signs: number[]; faces: Vec3[][] }>();
    for (const face of tensorPart(values)) {
      const signs = faceOctant(face);
      const parity = signs[0]*signs[1]*signs[2]>0 ? 1 : 0;
      if ((parity^data.phase)!==member) continue;
      const key = signs.join(',');
      const group = octants.get(key) ?? { signs,faces: [] };
      group.faces.push(face);
      octants.set(key,group);
    }
    return [...octants.values()].flatMap(({signs,faces}) => [
      ...projectSurface(faces,view,light), ...cutFaces(faces,signs,view),
    ].map(face => ({ ...face,member })));
  }).sort((a,b) => a.depth-b.depth);
}

export function tenderFill(base: Vec3, shade: number) {
  const lighting = .48+.54*(shade-49)/144;
  const specular = 27*clamp((shade-146)/47,0,1)**3;
  return `rgb(${base.map(value => Math.round(clamp(value*lighting+specular,0,255))).join(',')})`;
}

export function tenderProjected(eigenvalues: Vec3, view: Vec3) {
  return projectSurface(tensorPart(eigenvalues),tensorCamera(...view),light);
}

export function axialSpectrum(fa: number): Vec3 {
  const anisotropy = clamp(fa,0,1);
  const transverse = (Math.sqrt(3-2*anisotropy**2)-anisotropy)/3;
  return [transverse+anisotropy,transverse,transverse];
}

export function tenderArcAngle(firstFa: number, secondFa: number, rotation: number) {
  const v = Math.sqrt(clamp(firstFa,0,1)*clamp(secondFa,0,1)) *
    Math.abs(Math.sin(clamp(rotation,0,180)*Math.PI/180));
  return 90*(1-Math.sqrt(1-v));
}

export function tenderOrientationFaces(values: TenderOrientationData) {
  const render = (fa: number, angle: number, color: Vec3) =>
    tenderProjected(axialSpectrum(fa),[0,0,angle])
      .map(face => ({ ...face,fill: tenderFill(color,face.shade) }));
  return [
    ...render(values.firstFa,0,[77,94,200]),
    ...render(values.secondFa,values.rotation,[185,25,51]),
  ].sort((a,b) => a.depth-b.depth);
}
