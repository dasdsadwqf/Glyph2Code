type Point = readonly [number, number];
type Box = readonly [number, number, number, number];
type Anchor = 'center' | 'lower-left' | 'upper-right';

interface ContextLine {
  role: 'axis' | 'connection';
  points: readonly [Point, Point];
  stroke: string;
  width: number;
}

interface Tuple {
  id: string;
  x: number | null;
  y: number | null;
  width: number | null;
  height: number | null;
}

interface Options {
  frame: Point;
  plot: Box;
  xDomain: Point;
  yDomain: Point;
  sizeMax: Point;
  maxPixelSize: Point;
  anchor: Anchor;
  fill: string;
  background: string;
}

interface Display {
  frame: Point;
  box: Box | null;
  fill: string;
  background: string;
  context?: readonly ContextLine[];
  edgeSoftness?: number;
}

export type ConnectedChartsRectangleData =
  | {inputKind:'display-proxy'; record:null; display:Display}
  | {inputKind:'record'; record:Tuple | null; options:Options};

const coordinate = (value: unknown): value is number =>
  typeof value==='number' && Number.isFinite(value) && Math.abs(value)<=8192;
const point = (value:unknown):value is Point => Array.isArray(value) && value.length===2 && value.every(coordinate);
const box = (value:unknown):value is Box => Array.isArray(value) && value.length===4 && value.every(coordinate) &&
  value[2]>0 && value[3]>0 && coordinate(value[0]+value[2]) && coordinate(value[1]+value[3]);
const color = (value:unknown):value is string => typeof value==='string' && /^#[0-9a-f]{6}$/i.test(value);
const domain = (value:unknown):value is Point => Array.isArray(value) && value.length===2 &&
  value.every(v=>typeof v==='number' && Number.isFinite(v)) && value[0]<value[1] && Number.isFinite(value[1]-value[0]);
const inDomain = (value:unknown,[low,high]:Point):value is number|null =>
  value===null || (typeof value==='number' && Number.isFinite(value) && value>=low && value<=high);
const isArray:(value:unknown)=>boolean=Array.isArray;
const affine=(value:number,[minimum,maximum]:Point,start:number,span:number)=>
  start+(value-minimum)/(maximum-minimum)*span;

function require(condition:unknown,error:string):asserts condition {
  if(!condition)throw Error(error);
}

function mark([x,y,width,height]:Box,fill:string) {
  return {x,y,width,height,fill};
}

export function connectedChartsRectangleGeometry(data:ConnectedChartsRectangleData) {
  require(data?.inputKind==='record'||data?.inputKind==='display-proxy','Invalid input source.');
  const display=data.inputKind==='record'?data.options:data.display;
  require(display&&point(display.frame)&&display.frame.every(x=>x>0)&&color(display.background)&&
    color(display.fill),'Invalid frame or color range.');
  const geometry={frame:[...display.frame] as Point,background:display.background,context:[] as ContextLine[],
    mark:null as ReturnType<typeof mark>|null,anchor:null as Point|null,edgeSoftness:0,
    recordId:null as string|null,state:'unknown' as 'observed'|'unknown'|'zero'|'empty',inputKind:data.inputKind};
  if(data.inputKind==='display-proxy'){
    const {box:bounds,fill,context=[],edgeSoftness=0}=data.display;
    require(data.record===null&&(bounds===null||box(bounds))&&coordinate(edgeSoftness)&&
      edgeSoftness>=0&&edgeSoftness<=4,'Invalid archived rectangle bounds.');
    require(isArray(context)&&context.length<=20&&context.every(line=>line&&
      (line.role==='axis'||line.role==='connection')&&isArray(line.points)&&line.points.length===2&&
      line.points.every(point)&&color(line.stroke)&&coordinate(line.width)&&line.width>0),'Invalid archived context line.');
    geometry.context=[...context];
    geometry.edgeSoftness=edgeSoftness;
    if(bounds){
      geometry.mark=mark(bounds,fill);
      geometry.state='observed';
    }
    return geometry;
  }
  const {plot,xDomain,yDomain,sizeMax,maxPixelSize,anchor,fill}=data.options;
  require(box(plot)&&domain(xDomain)&&domain(yDomain)&&point(maxPixelSize)&&maxPixelSize.every(x=>x>0)&&
    isArray(sizeMax)&&sizeMax.length===2&&sizeMax.every(n=>typeof n==='number'&&Number.isFinite(n)&&n>0)&&
    ['center','lower-left','upper-right'].includes(anchor),'Invalid projection or size calibration range.');
  const {record}=data;
  if(record===null){
    geometry.state='empty';
    return geometry;
  }
  require(record&&typeof record.id==='string'&&record.id.trim()!==''&&
    inDomain(record.x,xDomain)&&inDomain(record.y,yDomain)&&inDomain(record.width,[0,sizeMax[0]])&&
    inDomain(record.height,[0,sizeMax[1]]),'Coordinates, dimensions or records outside explicit range.');
  geometry.recordId=record.id;
  const {x,y,width,height}=record;
  if(x===null||y===null||width===null||height===null)return geometry;

  const [left,top,w,h]=plot;
  const cx=affine(x,xDomain,left,w);
  const cy=affine(y,yDomain,top+h,-h);
  const mw=width/sizeMax[0]*maxPixelSize[0],mh=height/sizeMax[1]*maxPixelSize[1];
  geometry.anchor=[cx,cy];
  if(mw===0||mh===0){
    geometry.state='zero';
    return geometry;
  }
  const offset=anchor==='center'?[mw/2,mh/2]:anchor==='lower-left'?[0,mh]:[mw,0];
  const rectangle=[cx-offset[0]!,cy-offset[1]!,mw,mh] as const;
  require(box(rectangle),'Projected rectangle exceeds drawing range.');
  geometry.mark=mark(rectangle,fill);
  geometry.state='observed';
  return geometry;
}
