import { projectSurface, superellipsoidPoint, surface, type Vec3 } from './tensor.ts';

interface View {
  azimuth: number;
  elevation: number;
}

interface Alignment {
  alignment: number;
  biaxiality: number;
  normalization?: 'nematic' | 'general';
  sharpnessB?: number;
  sharpnessU?: number;
  minimumRadius?: number;
}

export type NematicData = View & { figure?: number } & (
  { mode: 'wire'; alpha: number; beta: number }
  | ({ mode: 'alignment' } & Alignment)
);

const constrain = (value: number, min: number, max: number, fallback = min) =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;

export function nematicParameters(values: Alignment) {
  const alignment = constrain(values.alignment,-1,1,0);
  const magnitude = Math.abs(alignment);
  const nematic = values.normalization !== 'general';
  const biaxiality = constrain(values.biaxiality,0,Math.min(1,(1-magnitude)*(nematic && alignment>=0 ? 2 : 1)));
  const isotropy = Math.max(0,1-magnitude-biaxiality*(nematic && alignment>=0 ? .5 : 1));
  const sharpB = constrain(values.sharpnessB ?? 1,.01,20,1);
  const sharpU = constrain(values.sharpnessU ?? 1,.01,20,1);
  const alpha = (1-biaxiality)**sharpB;
  const beta = alignment < 0 ? 1+3*magnitude**sharpU : (1-magnitude)**sharpU;
  const transverse = alignment < 0 ? 1-biaxiality*(nematic ? .5 : 1) : isotropy;
  const min = constrain(values.minimumRadius ?? .1,.01,.5,.1);
  const scale = (value: number) => min+(.5-min)*value;
  const axes: Vec3 = [scale(transverse), scale(1-Math.max(0,alignment)), .5];
  return { alpha,beta,axes };
}

const radians = (degrees: number) => (Number.isFinite(degrees) ? degrees : 0)*Math.PI/180;

export function renderNematic(values: NematicData) {
  const { alpha, beta, axes } = values.mode === 'alignment' ? nematicParameters(values) : {
    alpha: constrain(values.alpha,0,4,1), beta: constrain(values.beta,0,4,1), axes: [.5,.5,.5] as Vec3,
  };
  const a = radians(values.azimuth);
  const e = radians(values.elevation);
  const cosA = Math.cos(a), sinA = Math.sin(a), cosE = Math.cos(e), sinE = Math.sin(e);
  const project = ([polar,first,second]: Vec3): Vec3 => {
    const x = first*axes[0], y = second*axes[1], z = polar*axes[2];
    const horizontal = cosA*x-sinA*y;
    const depth = sinA*x+cosA*y;
    return [horizontal,cosE*z-sinE*depth,cosE*depth+sinE*z];
  };
  if (values.mode === 'alignment') {
    return { faces: projectSurface(surface(alpha,beta),project,[-.24,.5,.83]), wire: '' };
  }
  const point = (latitude: number, azimuth: number) => {
    const [x,y] = project(superellipsoidPoint(alpha,beta,latitude,azimuth));
    return `${(44*x).toFixed(3)},${(-44*y).toFixed(3)}`;
  };
  const latitudes = Array.from({length: 11}, (_, i) => (i/10-.5)*Math.PI);
  const azimuths = Array.from({length: 49}, (_, i) => i*2*Math.PI/48);
  const rings = latitudes.slice(1,-1).map(lat => azimuths.map(azimuth => point(lat,azimuth)));
  const meridians = azimuths.filter((_, i) => i<48 && i%4===0)
    .map(azimuth => Array.from({length: 41}, (_, i) => point((i/40-.5)*Math.PI,azimuth)));
  return { faces: [], wire: [...rings,...meridians].map(line => `M${line.join(' L')}`).join(' ') };
}
