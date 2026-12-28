import { polarPoint } from '../_shared/pareto-radial.ts';

type Point = [number,number];
type RGB = [number,number,number];
type ColorAnchor = { value:number; rgb:RGB };

export type MotionNode = { x:number; y:number; speed:number; muted?:boolean };
export type MotionChild = MotionNode & { radius:number; direction:number; bands:(number|null)[] };
export type MotionGlyph = {
  frame:Point; center:Point; radius:number; coreRatio:number; speed:number; direction:number;
  bands:(number|null)[]; appearance:'snapshot'|'diagram'|'offscreen'; scale:number; ink:number;
  nodes:MotionNode[] | null;
  edges:{from:number;to:number;strength:number}[] | null;
  nodeRadius?:number;
  arrowPlacement?:'radial';
  displayCalibration?: {
    core?: ColorAnchor;
    bands?: (ColorAnchor | null)[];
    arrow?: { baseRatio:number; tipRatio:number; halfWidthRatio:number };
  };
  nested?:MotionChild[];
  sourceEvidence?:string;
};

const snapshotSpeed:RGB[] = [[33,111,170],[70,153,199],[147,195,222],[216,232,241],
  [247,247,247],[250,219,199],[244,162,126],[212,91,72],[170,48,53]];
const diagramSpeed:RGB[] = [[43,94,137],[107,158,192],[217,235,240],[254,232,222],[202,66,38]];
const snapshotWeight:RGB[] = [[229,233,232],[150,164,167],[98,113,120],[75,95,104],[50,72,84]];
const diagramWeight:RGB[] = [[210,231,243],[84,137,183],[10,125,187],[17,62,108]];

function paletteChannels(value:number, palette:readonly RGB[]) {
  const scaled = Math.max(0, Math.min(1, value)) * (palette.length - 1);
  const lo = Math.floor(scaled);
  const high = Math.min(palette.length-1, lo+1);
  return palette[lo].map((channel,i)=>channel+(palette[high][i]-channel)*(scaled-lo));
}

export function motionColor(value:number, palette:readonly RGB[], anchor?:ColorAnchor | null) {
  let channels = paletteChannels(value,palette);
  if (anchor) {
    // A measured display color supplies a local correction while edits still
    // follow the shared palette and converge back to it beyond one interval.
    const reference = paletteChannels(anchor.value,palette);
    const amount = Math.max(0, 1-Math.abs(value-anchor.value)*(palette.length-1));
    channels = channels.map((channel,i)=>Math.max(0, Math.min(255,channel+amount*(anchor.rgb[i]-reference[i]))));
  }
  return 'rgb(' + channels.map(Math.round).join(',') + ')';
}

export function motionGlyphEncoding(data:MotionGlyph) {
  const radius = data.radius * Math.max(.1,data.scale);
  const coreRadius = radius * data.coreRatio;
  const calibration = data.displayCalibration;
  const [x,y] = data.center;
  const point = (r:number,angle:number):Point => {
    const [u,v] = polarPoint(r,angle);
    return [x+u,y+v];
  };
  const shifted = (forward:number,side:number):Point => {
    const [dx,dy] = point(forward,data.direction);
    const [sx,sy] = polarPoint(side,data.direction+90);
    return [dx+sx,dy+sy];
  };
  const clustered = data.coreRatio > .47 && data.appearance === 'snapshot';
  const wide = radius * (calibration?.arrow?.halfWidthRatio ?? (clustered ? .24 : .36));
  const base = radius * (calibration?.arrow?.baseRatio ?? .96);
  const tip = calibration?.arrow ? radius*calibration.arrow.tipRatio : radius+radius*(clustered ? .27 : .44);
  const diagramArrow = [point(radius*1.33,-44),point(radius*1.12,-66),point(radius*1.53,-57)];
  const radialArrow = [shifted(base,-wide),shifted(tip,0),shifted(base,wide)];
  const arrow = data.appearance === 'snapshot' || data.arrowPlacement === 'radial'
    ? radialArrow
    : diagramArrow.map(p => {
      const theta = (data.direction-180)*Math.PI/180;
      const [u,v] = [p[0]-x,p[1]-y];
      return [x+u*Math.cos(theta)-v*Math.sin(theta),y+u*Math.sin(theta)+v*Math.cos(theta)] as Point;
    });
  const colors = data.appearance === 'snapshot' ? snapshotSpeed : diagramSpeed;
  const links = data.appearance === 'snapshot' ? snapshotWeight : diagramWeight;
  const step = 360 / data.bands.length;
  const overlap = Math.min(step*.38, 34/Math.max(1,radius));
  const sectors = data.bands.flatMap((weight,i) => {
    if (weight === null) return [];
    const start = i*step;
    const end = (i+1)*step + (data.bands[(i+1)%data.bands.length] === null ? .09 : overlap);
    return [{
      path: `M${x} ${y} L${point(radius,start).join(' ')} A${radius} ${radius} 0 ${end-start>180 ? 1 : 0} 1 ${point(radius,end).join(' ')} Z`,
      fill: motionColor(weight*data.ink,links,calibration?.bands?.[i]),
    }];
  });
  const nodes = (data.nodes ?? []).map(n => ({
    position: [x+n.x*radius,y+n.y*radius] as Point,
    fill: motionColor(n.speed,colors),
    muted: n.muted,
  }));
  const edges = (data.edges ?? []).flatMap(e => {
    const start = nodes[e.from]?.position, end = nodes[e.to]?.position;
    return start && end ? [{start,end,color:motionColor(e.strength*data.ink,links)}] : [];
  });
  const nested = data.nested?.map(child => ({
    ...data, center: [x+child.x*radius,y+child.y*radius] as Point, nodeRadius:0,
    arrowPlacement:'radial' as const,
    radius: child.radius*data.radius, coreRatio:.45, speed:child.speed, direction:child.direction,
    bands:child.bands, nodes:[], edges:[], nested:undefined, displayCalibration:undefined,
  }));
  return {
    radius,coreRadius,arrow,sectors,nodes,edges,nested,
    internalNetworkKnown:data.nodes !== null && data.edges !== null,
    coreColor:motionColor(data.speed,colors,calibration?.core),
  };
}
