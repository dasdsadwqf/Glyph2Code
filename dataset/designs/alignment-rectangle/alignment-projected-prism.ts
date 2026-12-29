import { alignmentFaceObservationGeometry, type AlignmentFaceObservation, type AlignmentFaceObservationEdits } from './alignment-face-observation.ts';

type Point = readonly [number, number];
type FacePaint = readonly [string | null, string | null, string | null, string | null];

export interface AlignmentProjectedPrismProjection {
  readonly depth: Point;
  readonly sideColors: FacePaint;
}

export interface AlignmentProjectedPrismRecord extends AlignmentProjectedPrismProjection {
  readonly center: Point;
  readonly director: Point;
  readonly length: number;
  readonly width: number;
  readonly topColor: string;
}

export type AlignmentProjectedPrismInput = {
  readonly inputKind: 'display-proxy';
  readonly observation: AlignmentFaceObservation;
  readonly projection: AlignmentProjectedPrismProjection;
  readonly displaySampling?: 'native-pixel-centers';
} | {
  readonly inputKind: 'projection-record';
  readonly frame: Point;
  readonly record: AlignmentProjectedPrismRecord;
  readonly displaySampling?: never;
};

const rgb = (value: unknown) => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value);
const point = (value: unknown): value is Point => Array.isArray(value) && value.length === 2 && value.every(Number.isFinite);
const axial = (value: number) => (value % 180 + 180) % 180;
const translate = ([x,y]: Point, [dx,dy]: Point): Point => [x+dx,y+dy];

function rotate([x,y]: Point, angle: number): Point {
  const r = angle * Math.PI / 180;
  const cos = Math.cos(r), sin = Math.sin(r);
  return [x*cos-y*sin,x*sin+y*cos];
}

export function alignmentProjectedPrismGeometry(input: AlignmentProjectedPrismInput, edits: AlignmentFaceObservationEdits={}) {
  if (input?.displaySampling !== undefined
      && (input.inputKind !== 'display-proxy' || input.displaySampling !== 'native-pixel-centers')) {
    throw Error('Native pixel sampling requires estimates on a known source raster.');
  }
  let top: readonly Point[], frame: Point, bearing: number, topColor: string;
  let projection: AlignmentProjectedPrismProjection;
  let depthAngle = 0;
  if (input?.inputKind === 'display-proxy') {
    const g = alignmentFaceObservationGeometry(input.observation,edits);
    if (g.kind !== 'complete-visible-top-face') throw Error('Drawing sides requires a verifiable complete top face.');
    ({frame,bearing,points:top,color:topColor} = g);
    projection = input.projection;
    depthAngle = axial(bearing-input.observation.observedChannels.bearing+90)-90;
  } else if (input?.inputKind === 'projection-record') {
    const r = input.record;
    frame = input.frame;
    if (!point(frame) || frame.some(value => value<=0) || !point(r?.center)
        || ![r.length,r.width].every(value => Number.isFinite(value) && value>0) || r.length<r.width || !rgb(r.topColor)) {
      throw Error('Projection record requires valid canvas, center, dimensions and top color.');
    }
    if (!point(r.director) || r.director.every(value=>value===0)) throw Error('Unoriented principal axis requires a nonzero planar vector.');
    bearing=axial(Math.atan2(r.director[1],r.director[0])*180/Math.PI);
    topColor=r.topColor;
    const l=r.length/2,w=r.width/2;
    const corners: readonly Point[] = [[-l,-w],[l,-w],[l,w],[-l,w]];
    top=corners.map(p=>translate(rotate(p,bearing),r.center));
    projection=r;
  } else {
    throw Error('Oriented rectangles require display estimates or new projection records.');
  }
  if (!point(projection?.depth) || !Array.isArray(projection.sideColors) || projection.sideColors.length!==4
      || projection.sideColors.some(color=>color!==null && !rgb(color))) {
    throw Error('Specify side projections and side colors of the four top edges. Hidden sides may be null.');
  }
  const depth=rotate(projection.depth,depthAngle);
  const orientation=Math.sign(top.reduce((sum,[x,y],i)=>{
    const [u,v]=top[(i+1)%4]!;
    return sum+x*v-u*y;
  },0));
  if (!orientation || top.some(p=>!point(p))) throw Error('Projected top face must not degenerate.');
  const sides=top.flatMap((a,edge)=>{
    const b=top[(edge+1)%4]!;
    const signed=orientation*((b[1]-a[1])*depth[0]-(b[0]-a[0])*depth[1]);
    if (signed<=1e-9) return [];
    const color=projection.sideColors[edge];
    if (!color) throw Error('Unknown visible face color. Specify it explicitly.');
    const points=[a,b,translate(b,depth),translate(a,depth)];
    if (points.some(p=>!point(p))) throw Error('Projected side coordinates outside display range.');
    return [{edge,color,points}];
  });
  return {frame,bearing,top,topColor,sides,depth};
}

/** Paint measured faces at native pixel centers, with the top over any visible sides. */
export function alignmentProjectedPrismNativeRaster<
  Geometry extends Pick<ReturnType<typeof alignmentProjectedPrismGeometry>, 'frame'|'top'|'topColor'|'sides'>
>(geometry: Geometry) {
  const [width,height] = geometry.frame;
  if (![width,height].every(value => Number.isSafeInteger(value) && value > 0)
      || !Number.isSafeInteger(width*height*4)) {
    throw Error('Native pixel canvas requires valid integer dimensions.');
  }
  const pixels = new Uint8ClampedArray(width*height*4).fill(255);
  const faces: {points:readonly Point[];color:string}[] = [
    ...geometry.sides,
    {points:geometry.top,color:geometry.topColor},
  ];
  for (const {points,color} of faces) {
    const minX = Math.max(0,Math.ceil(Math.min(...points.map(([x])=>x))-.5));
    const maxX = Math.min(width-1,Math.floor(Math.max(...points.map(([x])=>x))-.5));
    const minY = Math.max(0,Math.ceil(Math.min(...points.map(([,y])=>y))-.5));
    const maxY = Math.min(height-1,Math.floor(Math.max(...points.map(([,y])=>y))-.5));
    const orientation = Math.sign(points.reduce((sum,[x,y],index)=>{
      const [nx,ny] = points[(index+1)%points.length]!;
      return sum + x*ny-y*nx;
    },0));
    const edges = points.map(([x,y],index)=>{
      const [nx,ny] = points[(index+1)%points.length]!;
      return {x,y,dx:nx-x,dy:ny-y};
    });
    const fill = [1,3,5].map(i=>Number.parseInt(color.slice(i,i+2),16));
    for (let y=minY;y<=maxY;y++) for (let x=minX;x<=maxX;x++) {
      const inside = edges.every(edge => orientation *
        (edge.dx*(y+.5-edge.y)-edge.dy*(x+.5-edge.x)) >= 0);
      if (inside) pixels.set(fill,(y*width+x)*4);
    }
  }
  return {width,height,pixels};
}
