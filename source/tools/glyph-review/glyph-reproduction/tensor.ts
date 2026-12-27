import { tensorCamera } from './general-tensor-3d.ts';
import type { RasterVertex } from './surface-raster.ts';
export type TensorShape = 'box' | 'cylinder' | 'ellipsoid' | 'superellipsoid';
export const directions = {
  'B-T': [0, 1, 0],
  'F-N': [0, 0, 1],
  'LBF-RTN': [1, 1, 1],
  'RBF-LTN': [-1, 1, 1],
} as const;
export type TensorOrientation = keyof typeof directions;
export type Vec3 = readonly [number, number, number];

const dot = (a: Vec3, b: Vec3) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const cross = (a: Vec3, b: Vec3): Vec3 =>
  [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
const norm = (v: Vec3): Vec3 => {
  const len = Math.hypot(...v) || 1;
  return [v[0]/len, v[1]/len, v[2]/len];
};

export function tensorEigenvalues(s: number, b: number): Vec3 {
  const uniaxial = Number.isFinite(s) ? Math.max(-.5, Math.min(1, s)) : 0;
  const limit = Math.abs(uniaxial)/(uniaxial === 1 ? 6 : 3);
  const biaxial = Number.isFinite(b) ? Math.max(0, Math.min(limit, b)) : 0;
  const signed = Math.sign(uniaxial)*biaxial;
  return [2*uniaxial/3, -uniaxial/3-signed, -uniaxial/3+signed];
}

function scaling(shape: TensorShape, eigenvalues: Vec3): { axes: Vec3; alpha: number; beta: number } {
  const [major, , minor] = eigenvalues;
  const min = .055;
  const max = .51;
  if (shape === 'superellipsoid') {
    const skew = Math.abs(3*major+6*minor);
    return {
      axes: major >= 0
        ? [max, min+(max-min)*(1+3*minor), min+(max-min)*(1-1.5*major)]
        : [max, max, min+(max-min)*(1-.5*skew)],
      alpha: Math.max(.035, 1-skew),
      beta: Math.max(.035, 1+(major >= 0 ? 3 : 18)*minor),
    };
  }
  const magnitude = Math.sqrt(2/3*dot(eigenvalues,eigenvalues));
  const axis = (lambda: number) => {
    if (shape === 'box') return Math.max(min, (lambda+magnitude)/2);
    if (shape === 'cylinder') return Math.max(.01, (lambda+.53)/2);
    return Math.max(min, lambda+1/3);
  };
  return { axes: [axis(eigenvalues[0]), axis(eigenvalues[1]), axis(eigenvalues[2])], alpha: 1, beta: 1 };
}

const box: Vec3[] = [
  [-1,-1,-1], [1,-1,-1], [1,1,-1], [-1,1,-1],
  [-1,-1,1], [1,-1,1], [1,1,1], [-1,1,1],
];
const boxFaces = [[0,1,2,3],[4,5,6,7],[0,1,5,4],[2,3,7,6],[0,3,7,4],[1,2,6,5]];
const segments = 36;
const tau = 2*Math.PI;

function cylinder(): Vec3[][] {
  const circle = Array.from({ length: segments }, (_, i) => i*tau/segments);
  const low: Vec3[] = circle.map(a => [-1, Math.cos(a), Math.sin(a)]);
  const high: Vec3[] = circle.map(a => [1, Math.cos(a), Math.sin(a)]);
  return [low, high, ...low.map((v, i) => {
    const j = (i+1)%segments;
    return [v, low[j], high[j], high[i]];
  })];
}

export function superellipsoidPoint(alpha: number, beta: number, latitude: number, azimuth: number): Vec3 {
  const pow = (x: number, power: number) => Math.abs(x)<1e-10 ? 0 : Math.sign(x)*Math.abs(x)**power;
  const radius = pow(Math.cos(latitude), beta);
  return [
    pow(Math.sin(latitude), beta),
    radius*pow(Math.cos(azimuth), alpha),
    radius*pow(Math.sin(azimuth), alpha),
  ];
}

export function surface(alpha: number, beta: number): Vec3[][] {
  const levels = 20;
  const point = (i: number, j: number) =>
    superellipsoidPoint(alpha, beta, (i/levels-.5)*Math.PI, j*tau/segments);
  const faces: Vec3[][] = [];
  for (let i = 0; i < levels; i++) {
    for (let j = 0; j < segments; j++) {
      const lower = point(i, j);
      const upper = point(i+1, j);
      if (i === 0) faces.push([lower, upper, point(i+1, j+1)]);
      else if (i === levels-1) faces.push([lower, point(i, j+1), upper]);
      else faces.push([lower, point(i, j+1), point(i+1, j+1), upper]);
    }
  }
  return faces;
}

export function tensorFaces(shape: TensorShape, s: number, b: number, orientation: TensorOrientation) {
  const { axes, alpha, beta } = scaling(shape, tensorEigenvalues(s,b));
  const direction = norm(directions[orientation]);
  const up: Vec3 = orientation === 'B-T' ? [1,0,0] : orientation === 'F-N' ? [0,1,0]
    : [-.30, Math.sign(direction[0])*.30, 1];
  const along = dot(up,direction);
  const third = norm([up[0]-along*direction[0],up[1]-along*direction[1],up[2]-along*direction[2]]);
  const second = cross(third,direction);
  const project = (v: Vec3): Vec3 => {
    const value = (i: 0 | 1 | 2) => v[0]*axes[0]*direction[i]+v[1]*axes[1]*second[i]+v[2]*axes[2]*third[i];
    return [value(0),value(1),value(2)];
  };
  const faces = shape === 'box' ? boxFaces.map(face => face.map(i => box[i]))
    : shape === 'cylinder' ? cylinder() : surface(alpha,beta);
  return projectSurface(faces, project, norm([-.65,.9,1.4]));
}

export function projectSurface(faces: Vec3[][], project: (point: Vec3) => Vec3, light: Vec3) {
  return faces.flatMap(face => {
    const coords = face.map(project);
    const mean = (i: 0 | 1 | 2) => coords.reduce((sum,v) => sum+v[i],0)/coords.length;
    const centroid: Vec3 = [mean(0),mean(1),mean(2)];
    const normal = norm(cross(sub(coords[1],coords[0]),sub(coords[2],coords[0])));
    const sign = dot(normal,centroid) < 0 ? -1 : 1;
    if (normal[2]*sign <= 1e-8) return [];
    const shade = Math.round(49+144*Math.max(0,sign*dot(normal,light)));
    return [{
      points: coords.map(v => `${(v[0]*44).toFixed(3)},${(-v[1]*44).toFixed(3)}`).join(' '),
      shade, depth: centroid[2], extent: 44*Math.max(...coords.map(v => Math.max(Math.abs(v[0]),Math.abs(v[1])))),
    }];
  }).sort((a,b) => a.depth-b.depth);
}

export type KindlmannShape = 'box' | 'cylinder' | 'ellipsoid' | 'superquadric' | 'wire';
export type TensorPole = 'x' | 'z';
export interface KindlmannView {
  camera?: [number,number,number];
  light?: [number,number,number];
  ambient?: number; diffuse?: number; specular?: number;
  axisLength?: number; axisWidth?: number;
  frame?: [number,number]; center?: [number,number]; scale?: number;
  smooth?: boolean;
}

const kindlmannX: Vec3 = [.72517537, .67574798, .13223216];
const kindlmannUp: Vec3 = [-.37944294, .55243057, -.74218833];
const kindlmannDepth = cross(kindlmannUp,kindlmannX);
const keepUnit = (value: number) => Number.isFinite(value) ? Math.max(0, Math.min(1,value)) : 0;

export function kindlmannSurface(
  shape: KindlmannShape, linear: number, planar: number, gamma: number,
  wireAlpha: number, wireBeta: number, cylinderTie?: TensorPole, view?:KindlmannView,
) {
  const l = keepUnit(linear);
  const p = Math.min(keepUnit(planar),1-l);
  const minor = (1-l-p)/3;
  const middle = minor+p/2;
  const major = middle+l;
  const wire = shape==='wire';
  const sharp = shape==='superquadric' ? Math.max(0, Number(gamma)||0) : 0;
  const exponent = (value: number) => Math.max(.001,(1-value)**sharp);
  const alpha = wire ? Math.max(.001,Number(wireAlpha)||1) : exponent(Math.min(l,p));
  const beta = wire ? Math.max(.001,Number(wireBeta)||1) : exponent(Math.max(l,p));
  const pole = wire ? 'z' : shape==='cylinder' && Math.abs(l-p)<1e-9 && cylinderTie ? cylinderTie
    : l>=p ? 'x' : 'z';
  const axes = wire ? [.54,.54,.54] : [major,middle,minor].map(v => Math.max(.0173,v));
  const mesh = shape==='box' ? boxFaces.map(face => face.map(i => box[i]))
    : shape==='cylinder' ? cylinder() : surface(alpha,beta);
  const orient = view?.camera ? tensorCamera(...view.camera)
    : (v:Vec3):Vec3 => [dot(v,kindlmannX),dot(v,kindlmannUp),dot(v,kindlmannDepth)];
  const project = (v: Vec3): Vec3 => {
    const base = pole==='z' && shape!=='box' ? [v[1],v[2],v[0]] : v;
    const scaled: Vec3 = [base[0]*axes[0],base[1]*axes[1],base[2]*axes[2]];
    return orient(scaled);
  };
  const faces=projectSurface(mesh,project,norm(view?.light??[.1,.75,1.4]));
  if(view&&(view.ambient!==undefined||view.diffuse!==undefined||view.specular!==undefined)){
    for(const face of faces){
      const brightness=(face.shade-49)/144;
      face.shade=Math.round(Math.max(0,Math.min(255,(view.ambient??49)+(view.diffuse??144)*brightness+(view.specular??0)*brightness**20)));
    }
  }
  const axisLines: {start:[number,number];end:[number,number];depth:[number,number]}[]=[];
  if(view?.axisLength){
    for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
      const start:[number,number,number]=[0,0,0],end:[number,number,number]=[0,0,0];
      start[axis]=axes[axis]*sign;end[axis]=Math.max(axes[axis],Math.abs(view.axisLength))*sign;
      const a=orient(start),b=orient(end);axisLines.push({start:[44*a[0],-44*a[1]],end:[44*b[0],-44*b[1]],depth:[a[2],b[2]]});
    }
  }
  let geometry:{vertices:RasterVertex[];triangles:number[][]}|undefined;
  if(view?.smooth){
    const points:Vec3[]=[],normals:number[][]=[],lookup=new Map<string,number>(),triangles:number[][]=[];
    const index=(p:Vec3)=>{
      const key=p.map(v=>v.toFixed(9)).join(',');
      const found=lookup.get(key);if(found!==undefined)return found;
      const i=points.length;lookup.set(key,i);points.push(p);normals.push([0,0,0]);return i;
    };
    for(const face of mesh){
      const indices=face.map(p=>index(project(p)));
      for(let j=1;j<indices.length-1;j++){
        const [a,b,c]=[indices[0],indices[j],indices[j+1]],normal=cross(sub(points[b],points[a]),sub(points[c],points[a]));
        const center:Vec3=[0,1,2].map(k=>(points[a][k]+points[b][k]+points[c][k])/3) as unknown as Vec3;
        const sign=dot(normal,center)<0?-1:1;
        for(const i of [a,b,c])for(let k=0;k<3;k++)normals[i][k]+=normal[k]*sign;
        triangles.push([a,b,c]);
      }
    }
    const light=norm(view.light??[.1,.75,1.4]);
    geometry={triangles,vertices:points.map((p,i):RasterVertex=>[p[0],-p[1],p[2],Math.max(0,dot(norm(normals[i] as unknown as Vec3),light))])};
  }
  const result={alpha,beta,pole,faces};
  return view ? {...result,axes:axisLines,geometry} : result as typeof result&{axes?:typeof axisLines;geometry?:typeof geometry};
}
