type Point = [number, number];

export interface EdgeColumn {
  x: number;
  from: number;
  to: number;
}

interface EdgeLayer {
  rows: number[];
  columns: EdgeColumn[];
  color: string;
  endpointSize: number;
  lineWidth: number;
}

interface StairBlock {
  origin: Point;
  scale: Point;
  treads: number;
  rise: number;
  orientation: 'up' | 'down' | 'plateau';
  corner: number;
}

interface MotifFrame { frame: Point }

export interface MotifGraph extends MotifFrame {
  mode: 'graph';
  edges: EdgeLayer;
}

export interface MotifClique extends MotifFrame {
  mode: 'clique';
  origin: Point;
  scale: Point;
  color: string;
  corner: number;
  nodes: number;
  edgeCount: number;
  square: boolean;
  edges?: EdgeLayer;
}

export interface MotifPath extends MotifFrame {
  mode: 'path';
  origin: Point;
  rowHeight: number;
  columnWidth: number;
  nodes: number;
  color: string;
  thickness: number;
  closing?: { style: 'separate' | 'enclosed'; x: number; width: number; inset: number; gap: number; corner: number };
}

export interface MotifConnector extends MotifFrame {
  mode: 'connector';
  anchors: [number, number];
  originX: number;
  width: number;
  anchorHeight: number;
  color: string;
  spanNodes: { x: number; fraction: number }[];
  endpointSize: number;
  lineWidth: number;
}

export interface MotifPixels extends MotifFrame {
  mode: 'pixels';
  background: { origin: Point; size: Point; color: string; radius: number };
  layout: { x: number; width: number; step: number; rows: { y: number; height: number }[] };
  palette: string[];
  values: number[][];
}

export interface MotifStaircase extends MotifFrame {
  mode: 'staircase';
  color: string;
  blocks: StairBlock[];
  edges?: EdgeLayer;
  overlay?: EdgeLayer;
}

type TriangleCorner = 'upper-left' | 'lower-left' | 'lower-right';

export interface MotifHatched extends MotifFrame {
  mode: 'hatched';
  color: string;
  spans: number;
  strokeWidth: number;
  panels: { origin: Point; scale: Point; corner: TriangleCorner;
    stripes: { angle: number; offset: number; width: number }[] }[];
}

export interface MotifDiagram extends MotifFrame {
  mode: 'diagram';
  type: 'clique' | 'connector' | 'fan';
  origin: Point;
  scale: Point;
  nodes: number;
  color: string;
  stroke: string;
  strokeWidth: number;
  fan?: { start: number; angle: number; radius: number };
}

export type BioFabricMotif = MotifGraph | MotifClique | MotifPath | MotifConnector | MotifPixels | MotifStaircase | MotifHatched | MotifDiagram;

export function edgeEndpoints(edge: EdgeColumn, rows: number[]): [Point, Point] {
  const index = (i: number) => Math.max(0, Math.min(rows.length-1, i));
  return [[edge.x, rows[index(edge.from)]], [edge.x, rows[index(edge.to)]]];
}

export function extent(scale: Point, counts: Point): Point {
  return [scale[0]*Math.max(1,counts[0]), scale[1]*Math.max(1,counts[1])];
}

export function slopeBand([x,y]: Point, width: number, height: number, thickness: number): Point[] {
  return [[x,y],[x+thickness,y],[x+width,y+height],[x+width-thickness,y+height]];
}

export function pixelColor(palette: string[], value: number) {
  return palette[Math.round(Math.min(1,Math.max(0,value))*(palette.length-1))];
}

export function stairTriangle([x,y]: Point, w: number, h: number, orientation: 'up' | 'down'): Point[] {
  if (orientation==='up') return [[x,y],[x+w,y],[x+w,y+h]];
  return [[x,y],[x,y+h],[x+w,y+h]];
}

export function connectionTriangle([x,y]: Point, w: number, h: number, corner: TriangleCorner): Point[] {
  if (corner==='upper-left') return [[x,y],[x+w,y],[x,y+h]];
  if (corner==='lower-left') return stairTriangle([x,y],w,h,'down');
  return [[x+w,y],[x+w,y+h],[x,y+h]];
}

export function fanSector(radius: number, start: number, angle: number) {
  const polar = (a: number) => `${radius*Math.cos(a*Math.PI/180)} ${radius*Math.sin(a*Math.PI/180)}`;
  const sweep = Math.min(359.99,Math.max(.01,angle));
  return `M 0 0 L ${polar(start)} A ${radius} ${radius} 0 ${sweep>180?1:0} 1 ${polar(start+sweep)} Z`;
}

export function nodeLinkSilhouette(type: 'clique' | 'connector', width: number, height: number) {
  const p = (x: number,y: number) => `${x*width} ${y*height}`;
  if (type==='connector') {
    return `M ${p(.5,0)} Q ${p(.67,.32)} ${p(1,.5)} Q ${p(.67,.68)} ${p(.5,1)}
      Q ${p(.33,.68)} ${p(0,.5)} Q ${p(.33,.32)} ${p(.5,0)} Z`;
  }
  return `M ${p(.5,.18)}
    C ${p(.96,-.18)} ${p(1.17,.02)} ${p(.82,.5)}
    C ${p(1.17,.98)} ${p(.96,1.18)} ${p(.5,.82)}
    C ${p(.04,1.18)} ${p(-.17,.98)} ${p(.18,.5)}
    C ${p(-.17,.02)} ${p(.04,-.18)} ${p(.5,.18)} Z`;
}

export function roundedPolygon(points: Point[], radius: number) {
  const near = (point: Point, other: Point): Point => {
    const length = Math.hypot(other[0]-point[0], other[1]-point[1]);
    const ratio = Math.min(.25,radius/Math.max(.001,length));
    return [point[0]+ratio*(other[0]-point[0]),point[1]+ratio*(other[1]-point[1])];
  };
  return points.map((point,i) => {
    const before = near(point,points[(i+points.length-1)%points.length]);
    const after = near(point,points[(i+1)%points.length]);
    return `${i===0?'M':'L'} ${before.join(' ')} Q ${point.join(' ')} ${after.join(' ')}`;
  }).join(' ')+' Z';
}
