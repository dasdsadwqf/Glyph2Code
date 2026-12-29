type Point = readonly [number, number];
type Quad = readonly [Point, Point, Point, Point];
type Quarter = 0 | 1 | 2 | 3;
type State = boolean | null;

interface AnalystSeat {
  id: string;
  color: string;
  workspaceQuarter: Quarter;
  read: State;
}

interface ReadStatusRecord {
  analystSeats: readonly AnalystSeat[];
  ownerQuarter: Quarter | null;
}

interface ReadStatusOptions {
  frame: Point;
  center: Point;
  side: number;
  unreadOpacity: number;
  backdrop: string;
}

interface ObservedSector {
  role: 'blue' | 'orange' | null;
  read: State;
  fill: string | null;
}

interface ContextStop {
  offset: number;
  color: string;
}

interface ContextRect {
  bounds: readonly [number, number, number, number];
  fill: string | {from: Point; to: Point; stops: readonly ContextStop[]};
}

interface ReadStatusDisplay {
  frame: Point;
  center: Point;
  corners: Quad;
  backdrop: string;
  sectors: readonly [ObservedSector, ObservedSector, ObservedSector, ObservedSector];
  transform?: readonly [number, number, number, number];
  background?: readonly ContextRect[];
  softness?: number;
}

export type DocumentReadStatusData =
  | {inputKind: 'display-proxy'; record: null; display: ReadStatusDisplay}
  | {inputKind: 'record'; record: ReadStatusRecord; options: ReadStatusOptions};

const limit = 8192;
const coordinate = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && Math.abs(x) <= limit;
const point = (v: unknown): v is Point => Array.isArray(v) && v.length === 2 && v.every(coordinate);
const color = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const state = (v: unknown): v is State => v === null || typeof v === 'boolean';
const quarter = (v: unknown): v is Quarter => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 3;
const readState = (v: State) => v === null ? 'unknown' : v ? 'read' : 'unread';
const isArray: (value: unknown) => boolean = Array.isArray;

function require(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function validQuad(center: Point, corners: Quad) {
  if (!isArray(corners) || corners.length !== 4 || !corners.every(point)) return false;
  const check = (axis: Point, i: number) => {
    const next = corners[(i+1)%4]!, following = corners[(i+2)%4]!;
    const cross = ([x, y]: Point) => (next[0]-axis[0])*(y-axis[1])-(next[1]-axis[1])*(x-axis[0]);
    return cross(center) > 0 && cross(following) > 0;
  };
  return corners.every(check);
}

function triangle(center: Point, corners: Quad, viewQuarter: number) {
  return [center, corners[viewQuarter]!, corners[(viewQuarter+1)%4]!]
    .map(pair => pair.join(',')).join(' ');
}

function validBackground(rects: readonly ContextRect[]) {
  return isArray(rects) && rects.length <= 20 && rects.every(rect => {
    if (!rect || !isArray(rect.bounds) || rect.bounds.length !== 4 ||
      !rect.bounds.every(coordinate) || rect.bounds[2] <= 0 || rect.bounds[3] <= 0) return false;
    const fill = rect.fill;
    if (color(fill)) return true;
    return fill && typeof fill === 'object' && point(fill.from) && point(fill.to) &&
      (fill.from[0] !== fill.to[0] || fill.from[1] !== fill.to[1]) &&
      isArray(fill.stops) && fill.stops.length >= 2 && fill.stops.length <= 8 &&
      fill.stops[0]?.offset === 0 && fill.stops.at(-1)?.offset === 1 &&
      fill.stops.every((stop, i) => stop && color(stop.color) && coordinate(stop.offset) &&
        (i === 0 || stop.offset > fill.stops[i-1]!.offset));
  });
}

export function documentReadStatusGeometry(data: DocumentReadStatusData) {
  require(data?.inputKind === 'record' || data?.inputKind === 'display-proxy', 'Unrecognized input source.');
  const options = data.inputKind === 'record' ? data.options : data.display;
  require(options && point(options.frame) && options.frame.every(n => n > 0) &&
    point(options.center) && color(options.backdrop), 'Invalid frame position or color range.');
  const base = {inputKind:data.inputKind, frame:[...options.frame] as Point, backdrop:options.backdrop};
  if (data.inputKind === 'display-proxy') {
    const {center,corners,sectors,transform,background=[],softness=0} = data.display;
    require(validQuad(center,corners), 'Invalid archived triangular partition bounds.');
    require(data.record === null && isArray(sectors) && sectors.length === 4 && sectors.every(s =>
      s && state(s.read) && (s.role === null || s.role === 'blue' || s.role === 'orange') &&
      (s.fill === null || color(s.fill))), 'Invalid archived analyst or reading state.');
    require(validBackground(background) && coordinate(softness) && softness >= 0 && softness <= 4,
      'Invalid archived screen background or softening range.');
    if (transform) {
      const [sx,sy,tx,ty] = transform;
      require(isArray(transform) && transform.length === 4 && transform.every(coordinate) &&
        sx > 0 && sy > 0 && sx <= 16 && sy <= 16 && coordinate(tx) && coordinate(ty), 'Invalid archived transform bounds.');
    }
    return {...base, orientationKnown:false, transform:transform ? 'matrix(' + [transform[0],0,0,
      transform[1],transform[2],transform[3]].join(' ') + ')' : '', background, softness,
      sectors: sectors.map((s,viewQuarter) => ({id:null, role:s.role, viewQuarter, state:readState(s.read),
        points:triangle(center,corners,viewQuarter), fill:s.fill ?? 'none', opacity:1, stroke:'none'}))};
  }
  const {analystSeats,ownerQuarter} = data.record ?? {};
  const {side,center,unreadOpacity} = data.options;
  require(ownerQuarter === null || quarter(ownerQuarter), 'Invalid viewer orientation.');
  require(coordinate(side) && side>0 && center.every(n => coordinate(Math.abs(n)+side/2)) &&
    coordinate(unreadOpacity) && unreadOpacity>0 && unreadOpacity<1, 'Invalid square size or unread opacity range.');
  require(analystSeats && isArray(analystSeats) && analystSeats.length <= 4 && analystSeats.every(s =>
    s && typeof s.id === 'string' && s.id.trim() !== '' && color(s.color) && quarter(s.workspaceQuarter) && state(s.read)) &&
    new Set(analystSeats.map(s=>s.id)).size===analystSeats.length &&
    new Set(analystSeats.map(s=>s.workspaceQuarter)).size===analystSeats.length, 'Analysts and seats must be unique with valid reading states.');
  const [x,y] = center;
  const r = side/2;
  const corners: Quad = [[x-r,y-r],[x+r,y-r],[x+r,y+r],[x-r,y+r]];
  return {...base, orientationKnown:ownerQuarter!==null, transform:'', background:[] as ContextRect[], softness:0,
    sectors:analystSeats.map(s=>{
      // Owner-facing presentation assumes the viewer is below the frame.
      const viewQuarter = ownerQuarter===null ? s.workspaceQuarter : (s.workspaceQuarter-ownerQuarter+6)%4;
      return {id:s.id, role:null, viewQuarter, state:readState(s.read), points:triangle(center,corners,viewQuarter),
        fill:s.read===null?'none':s.color, opacity:s.read===false?unreadOpacity:1, stroke:s.read===null?s.color:'none'};
    })};
}
