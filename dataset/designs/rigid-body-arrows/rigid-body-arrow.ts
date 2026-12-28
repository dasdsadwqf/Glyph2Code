import { tensorCamera } from '../_shared/general-tensor-3d.ts';
import type { Vec3 } from '../_shared/tensor.ts';

type Point = readonly [x: number, y: number];
type Basis3 = readonly [Vec3, Vec3];
export type RigidBodyArrowVariant = 'flat-head' | 'cross-head' | 'cone-head' | 'pyramid-shaped';
const VARIANTS = ['flat-head','cross-head','cone-head','pyramid-shaped'] as const;

interface Paint {
  stroke: string;
  strokeWidth: number;
  hiddenDash?: number;
  tailDash?: number;
}

interface Camera {
  frame: Point;
  center: Point;
  anglesDeg: Vec3;
  scale: number;
}

export interface RigidBodyArrowOptions {
  variant: RigidBodyArrowVariant;
  camera: Camera;
  headWidthFraction: number;
  headLengthFraction?: number;
  shaftDiameterFraction?: number;
  headRollDeg?: number;
  paint: Paint;
}

export interface RigidBodyArrowRecord {
  origin: Vec3;
  vector: Vec3 | null;
}

type Head = { headLength: number; headWidth: number };
export type RigidBodyArrowDisplayShape =
  | ({ kind: 'flat-head' } & Head)
  | ({ kind: 'cross-head'; frontDrop: number; backRise: number; backWidth: number } & Head)
  | ({ kind: 'cone-head'; shaftDiameter: number; headRimDepth: number; shaftCapDepth: number } & Head)
  | { kind: 'pyramid-shaped'; baseSideA: Point; baseSideB: Point; hiddenTipInset?: number };

export interface RigidBodyArrowDisplay {
  inputKind: 'display-proxy';
  frame: Point;
  tail: Point;
  tip: Point;
  shape: RigidBodyArrowDisplayShape;
  paint: Paint;
  sourceKey?: string;
}

export interface RigidBodyArrowRecordInput {
  inputKind: 'record';
  record: RigidBodyArrowRecord;
  options: RigidBodyArrowOptions;
}

export type RigidBodyArrowInput = RigidBodyArrowDisplay | RigidBodyArrowRecordInput;

type Role = 'shaft' | 'flat-head' | 'cross-front' | 'cross-rear' | 'cone-sides' | 'cone-shaft' |
  'cone-rim-front' | 'cone-rim-rear' | 'cone-tail-front' | 'cone-tail-rear' | 'pyramid-front' | 'pyramid-rear';
interface Mark {
  id: string;
  d: string;
  role: Role;
  hidden: boolean;
  dash?: number;
}

export interface RigidBodyArrowGeometry {
  inputKind: RigidBodyArrowInput['inputKind'];
  variant: RigidBodyArrowVariant;
  viewBox: readonly [0,0,number,number];
  state: 'ready' | 'end-on' | 'zero' | 'unknown' | 'display-observed';
  tail: Point;
  tip: Point | null;
  magnitude: number | null;
  apparentLength: number | null;
  marks: Mark[];
  paint: Required<Paint>;
  sourceKey: string | null;
}

function vector2(v: Point): Point {
  if (!Array.isArray(v) || v.length !== 2 || ![v[0],v[1]].every(Number.isFinite)) {
    throw new Error('二维几何需要两个有限坐标');
  }
  return [v[0],v[1]];
}

function vector3(v: Vec3): Vec3 {
  if (!Array.isArray(v) || v.length !== 3 || ![v[0],v[1],v[2]].every(Number.isFinite)) {
    throw new Error('三维记录需要三个有限分量');
  }
  return [v[0],v[1],v[2]];
}

function frameView(frame: Point): RigidBodyArrowGeometry['viewBox'] {
  const [w,h] = vector2(frame);
  if (w <= 0 || h <= 0) throw new Error('箭头画布宽高须为正数');
  return [0,0,w,h];
}

function paintOptions(p: Paint): Required<Paint> {
  if (!p || typeof p.stroke !== 'string' || !/^#[0-9a-f]{6}$/i.test(p.stroke)) {
    throw new Error('箭头线条颜色须是六位十六进制 RGB');
  }
  const hiddenDash = p.hiddenDash ?? p.strokeWidth*2;
  const tailDash = p.tailDash ?? hiddenDash*2;
  if (![p.strokeWidth,hiddenDash,tailDash].every(n => Number.isFinite(n) && n > 0)) {
    throw new Error('线宽与隐藏边虚线尺寸须有限且为正');
  }
  return { stroke: p.stroke, strokeWidth: p.strokeWidth, hiddenDash, tailDash };
}

const plus = (a: Vec3,b: Vec3): Vec3 => [a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const times = (v: Vec3,k: number): Vec3 => [v[0]*k,v[1]*k,v[2]*k];
const dot = (a: Vec3,b: Vec3) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross = (a: Vec3,b: Vec3): Vec3 => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm = (v: Vec3) => Math.hypot(...v);

function coord([x,y]: Point): string {
  if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error('箭头投影超出可显示范围');
  return `${x} ${y}`;
}

function polylines(...lines: Point[][]): string {
  return lines.map(line => `M ${line.map(coord).join(' L ')}`).join(' ');
}

function segment(marks: Mark[], role: Role, d: string, dash?: number) {
  marks.push({ id: `${role}-${marks.length}`, role, d, hidden: dash !== undefined, dash });
}

function lensHalf(
  point: (side: number, depth: number) => Point, radius: number, sag: number,
): string {
  // Build a symmetric rim from projected width and sag. The source control paths
  // are deliberately absent from this representation.
  const side = (u: number,v: number) => coord(point(u*radius,v*sag));
  return `M ${side(-1,0)} C ${side(-.69,.66)} ${side(-.34,1)} ${side(0,1)} C ${side(.34,1)} ${side(.69,.66)} ${side(1,0)}`;
}

function observedMarks(data: RigidBodyArrowDisplay, tail: Point, tip: Point, length: number, paint: Required<Paint>): Mark[] {
  const [ux,uy] = [(tip[0]-tail[0])/length,(tip[1]-tail[1])/length];
  const local = (base: Point, right: number, backward: number): Point =>
    [base[0]-uy*right-ux*backward,base[1]+ux*right-uy*backward];
  const shape = data.shape;
  const marks: Mark[] = [];
  if (shape.kind === 'pyramid-shaped') {
    const [al,ab] = vector2(shape.baseSideA);
    const [bl,bb] = vector2(shape.baseSideB);
    const hiddenTip = shape.hiddenTipInset ?? 0;
    if (!Number.isFinite(hiddenTip) || hiddenTip < 0 || hiddenTip >= length
      || !Number.isFinite(al*bb-ab*bl) || al*bb-ab*bl === 0) {
      throw new Error('金字塔观测底面和隐藏边终点无效');
    }
    const left = local(tail,-(al+bl)/2,-(ab+bb)/2);
    const near = local(tail,(al-bl)/2,(ab-bb)/2);
    const right = local(tail,(al+bl)/2,(ab+bb)/2);
    const far = local(tail,(bl-al)/2,(bb-ab)/2);
    segment(marks,'pyramid-rear',polylines([right,far,left],[far,local(tip,0,hiddenTip)]),paint.hiddenDash);
    segment(marks,'pyramid-front',polylines([left,tip,right,near,left],[tip,near]));
    return marks;
  }
  const { headLength,headWidth } = shape;
  if (![headLength,headWidth].every(v => Number.isFinite(v) && v > 0) || headLength > length) {
    throw new Error('观测箭头头部长度或宽度无效');
  }
  const base = local(tip,0,headLength);
  const radius = headWidth/2;
  if (shape.kind === 'flat-head') {
    segment(marks,'flat-head',polylines([tail,base,local(base,-radius,0),tip,local(base,radius,0),base]));
  } else if (shape.kind === 'cross-head') {
    const { frontDrop,backRise,backWidth } = shape;
    if (![frontDrop,backRise,backWidth].every(v => Number.isFinite(v) && v >= 0) || backWidth <= 0) {
      throw new Error('十字箭头的观测前后折面尺寸无效');
    }
    segment(marks,'cross-rear',polylines([base,local(base,-backWidth/2,-backRise),tip,local(base,backWidth/2,-backRise),base]),paint.hiddenDash);
    segment(marks,'cross-front',polylines([tail,base,local(base,-radius,frontDrop),tip,local(base,radius,frontDrop),base,tip]));
  } else {
    const { shaftDiameter,headRimDepth,shaftCapDepth } = shape;
    if (![shaftDiameter,headRimDepth,shaftCapDepth].every(v => Number.isFinite(v) && v >= 0)
      || shaftDiameter <= 0 || shaftDiameter > headWidth) {
      throw new Error('锥形箭头的观测边缘和轴径无效');
    }
    const shaftRadius = shaftDiameter/2;
    segment(marks,'cone-rim-rear',lensHalf((x,y) => local(base,x,y),radius,-headRimDepth),paint.hiddenDash);
    segment(marks,'cone-tail-rear',lensHalf((x,y) => local(tail,x,y),shaftRadius,-shaftCapDepth),paint.tailDash);
    segment(marks,'cone-sides',polylines([local(base,-radius,0),tip,local(base,radius,0)]));
    segment(marks,'cone-shaft',polylines(
      [local(tail,-shaftRadius,0),local(base,-shaftRadius,headRimDepth)],
      [local(tail,shaftRadius,0),local(base,shaftRadius,headRimDepth)]));
    segment(marks,'cone-rim-front',lensHalf((x,y) => local(base,x,y),radius,headRimDepth));
    segment(marks,'cone-tail-front',lensHalf((x,y) => local(tail,x,y),shaftRadius,shaftCapDepth));
  }
  return marks;
}

function displayGeometry(data: RigidBodyArrowDisplay): RigidBodyArrowGeometry {
  const variant = data.shape?.kind;
  if (!VARIANTS.includes(variant)) throw new Error('需要四种之一的观测箭头样式');
  if (data.sourceKey !== undefined && (typeof data.sourceKey !== 'string' || !data.sourceKey.trim())) {
    throw new Error('来源标识符无效');
  }
  const viewBox = frameView(data.frame);
  const tail = vector2(data.tail), tip = vector2(data.tip);
  const apparentLength = Math.hypot(tip[0]-tail[0],tip[1]-tail[1]);
  if (!Number.isFinite(apparentLength) || apparentLength <= 0) throw new Error('观测箭头需要非零有限轴线');
  const paint = paintOptions(data.paint);
  return {
    inputKind: 'display-proxy', variant, viewBox, state: 'display-observed', tail, tip, magnitude: null,
    apparentLength, marks: observedMarks(data,tail,tip,apparentLength,paint), paint, sourceKey: data.sourceKey ?? null,
  };
}

function rawOptions(o: RigidBodyArrowOptions) {
  if (!o || !VARIANTS.includes(o.variant)) throw new Error('选择有效的箭头样式');
  if (!o.camera || !Number.isFinite(o.camera.scale) || o.camera.scale <= 0) throw new Error('相机需要有限的正投影缩放');
  const viewBox = frameView(o.camera.frame);
  const center = vector2(o.camera.center);
  const angles = vector3(o.camera.anglesDeg);
  const headLength = o.headLengthFraction ?? .4;
  const headWidth = o.headWidthFraction;
  const shaftDiameter = o.shaftDiameterFraction ?? headWidth/4;
  const roll = o.headRollDeg ?? (o.variant === 'cross-head' || o.variant === 'pyramid-shaped' ? 45 : 0);
  if (!Number.isFinite(headLength) || headLength <= 0 || headLength > 1) throw new Error('相对头部长度须在 (0,1] 内');
  if (!Number.isFinite(headWidth) || headWidth <= 0 || !Number.isFinite(roll)) throw new Error('头部宽度和滚转角须有效');
  if (o.variant === 'cone-head' && (!Number.isFinite(shaftDiameter) || shaftDiameter <= 0 || shaftDiameter > headWidth)) {
    throw new Error('锥形箭轴直径须为正且不宽于头部');
  }
  const rotate = tensorCamera(angles[0]%360,angles[1]%360,angles[2]%360);
  const scale = o.camera.scale;
  const project = (v: Vec3): Point => {
    const [x,y,z] = rotate(v);
    const pt: Point = [center[0]+scale*x,center[1]-scale*y];
    if (![...pt,z].every(Number.isFinite)) throw new Error('箭头相机投影超出可显示范围');
    return pt;
  };
  return { variant:o.variant, viewBox, paint:paintOptions(o.paint), project, rotate, scale,
    headLength, headWidth, shaftDiameter, roll };
}

function transverseBasis(axis: Vec3, eye: Vec3): Basis3 {
  const right = cross(axis,eye);
  const span = norm(right) > 1e-10 ? right : cross(axis,Math.abs(axis[1]) < .9 ? [0,1,0] : [1,0,0]);
  const u = times(span,1/norm(span));
  return [u,cross(axis,u)];
}

function rawMarks(
  origin: Vec3, direction: Vec3, magnitude: number,
  config: ReturnType<typeof rawOptions>, tail: Point, tip: Point,
): Mark[] {
  const { variant,project,rotate,paint } = config;
  const axis: Vec3 = [direction[0]/magnitude,direction[1]/magnitude,direction[2]/magnitude];
  const viewer: Vec3 = [rotate([1,0,0])[2],rotate([0,1,0])[2],rotate([0,0,1])[2]];
  const [u,v] = transverseBasis(axis,viewer);
  const roll = (config.roll%360)*Math.PI/180;
  const a = plus(times(u,Math.cos(roll)),times(v,Math.sin(roll)));
  const b = plus(times(v,Math.cos(roll)),times(u,-Math.sin(roll)));
  const radius = magnitude*(config.headWidth/2);
  if (!Number.isFinite(radius) || radius <= 0) throw new Error('箭头尺寸超出可显示范围');
  const marks: Mark[] = [];
  if (variant === 'pyramid-shaped') {
    const corners = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t]) => plus(times(a,s!*radius),times(b,t!*radius)));
    const world = corners.map(c => plus(origin,c));
    const projected = world.map(project);
    const depths = corners.map(c => dot(c,viewer));
    const far = depths.indexOf(Math.min(...depths));
    const left = projected[(far+1)%4]!, front = projected[(far+2)%4]!, right = projected[(far+3)%4]!;
    segment(marks,'pyramid-rear',polylines([left,projected[far]!,right],[projected[far]!,tip]),paint.hiddenDash);
    segment(marks,'pyramid-front',polylines([left,tip,right,front,left],[tip,front]));
    return marks;
  }
  const baseWorld = plus(origin,times(direction,1-config.headLength));
  const base = project(baseWorld);
  if (variant === 'flat-head') {
    segment(marks,'flat-head',polylines([tail,base,project(plus(baseWorld,times(a,-radius))),tip,
      project(plus(baseWorld,times(a,radius))),base]));
  } else if (variant === 'cross-head') {
    const front: Point[][] = [[tail,base,tip]];
    const rear: Point[][] = [];
    for (const wing of [a,b,times(a,-1),times(b,-1)]) {
      const edge = [base,project(plus(baseWorld,times(wing,radius))),tip];
      (dot(wing,viewer) < -1e-10 ? rear : front).push(edge);
    }
    if (rear.length) segment(marks,'cross-rear',polylines(...rear),paint.hiddenDash);
    segment(marks,'cross-front',polylines(...front));
  } else {
    const near = dot(v,viewer) < 0 ? times(v,-1) : v;
    const onRim = (center: Vec3, r: number, angle: number): Point =>
      project(plus(center,plus(times(u,r*Math.cos(angle)),times(near,r*Math.sin(angle)))));
    const half = (center: Vec3, r: number, sign: number): Point[] =>
      Array.from({ length: 25 },(_,i) => onRim(center,r,sign*Math.PI*i/24));
    const shaftRadius = magnitude*(config.shaftDiameter/2);
    segment(marks,'cone-rim-rear',polylines(half(baseWorld,radius,-1)),paint.hiddenDash);
    segment(marks,'cone-tail-rear',polylines(half(origin,shaftRadius,-1)),paint.tailDash);
    segment(marks,'cone-sides',polylines([onRim(baseWorld,radius,0),tip,onRim(baseWorld,radius,Math.PI)]));
    segment(marks,'cone-shaft',polylines(
      [onRim(origin,shaftRadius,0),onRim(baseWorld,shaftRadius,0)],
      [onRim(origin,shaftRadius,Math.PI),onRim(baseWorld,shaftRadius,Math.PI)]));
    segment(marks,'cone-rim-front',polylines(half(baseWorld,radius,1)));
    segment(marks,'cone-tail-front',polylines(half(origin,shaftRadius,1)));
  }
  return marks;
}

function recordGeometry({ record,options }: RigidBodyArrowRecordInput): RigidBodyArrowGeometry {
  if (!record) throw new Error('需要箭头起点和向量记录');
  const config = rawOptions(options);
  const origin = vector3(record.origin);
  const direction = record.vector === null ? null : vector3(record.vector);
  const tail = config.project(origin);
  const initial: RigidBodyArrowGeometry = {
    inputKind:'record', variant:config.variant, viewBox:config.viewBox, state:'unknown', tail, tip:null,
    magnitude:null, apparentLength:null, marks:[], paint:config.paint, sourceKey:null,
  };
  if (direction === null) return initial;
  const magnitude = norm(direction);
  if (!Number.isFinite(magnitude)) throw new Error('向量幅度超出可显示范围');
  if (magnitude === 0) return { ...initial,state:'zero',tip:tail,magnitude,apparentLength:0 };
  const tip = config.project(plus(origin,direction));
  const apparentLength = Math.hypot(tip[0]-tail[0],tip[1]-tail[1]);
  if (!Number.isFinite(apparentLength) || !Number.isFinite(magnitude*config.scale)) throw new Error('箭头长度超出可显示范围');
  const state = apparentLength <= magnitude*config.scale*1e-12 ? 'end-on' : 'ready';
  return { ...initial,state,tip,magnitude,apparentLength,marks:rawMarks(origin,direction,magnitude,config,tail,tip) };
}

export function rigidBodyArrowGeometry(data: RigidBodyArrowInput): RigidBodyArrowGeometry {
  if (data?.inputKind === 'record') return recordGeometry(data);
  if (data?.inputKind === 'display-proxy') return displayGeometry(data);
  throw new Error('需要三维向量记录或原窗投影观测');
}

export function rigidBodyArrowViewport(model: RigidBodyArrowGeometry) {
  if (model.inputKind !== 'record') return model.viewBox;
  const [, ,width,height] = model.viewBox;
  const pad = model.state === 'unknown' ? 14 : Math.max(5,2*model.paint.strokeWidth+1);
  const [x,y] = model.tail;
  let left = Math.min(0, Math.floor(x-pad)), top = Math.min(0, Math.floor(y-pad));
  let right = Math.max(width, Math.ceil(x+pad)), bottom = Math.max(height, Math.ceil(y+pad));
  // Record marks are straight segments, including the sampled cone rims.
  // Their vertices enclose the full path; the pad includes mitered strokes.
  for (const mark of model.marks) for (const [,x,y] of mark.d.matchAll(/[ML] ([^ ]+) ([^ ]+)/g)) {
    left = Math.min(left, Math.floor(Number(x)-pad));
    top = Math.min(top, Math.floor(Number(y)-pad));
    right = Math.max(right, Math.ceil(Number(x)+pad));
    bottom = Math.max(bottom, Math.ceil(Number(y)+pad));
  }
  return [left,top,right-left,bottom-top];
}

export function rigidBodyArrowWithRecord(_source: RigidBodyArrowInput, record: RigidBodyArrowRecord,
  options: RigidBodyArrowOptions): RigidBodyArrowRecordInput {
  const next: RigidBodyArrowRecordInput = {
    inputKind: 'record',
    record: { origin:vector3(record.origin), vector:record.vector === null ? null : vector3(record.vector) },
    options: {
      variant:options.variant,headWidthFraction:options.headWidthFraction,headLengthFraction:options.headLengthFraction,
      shaftDiameterFraction:options.shaftDiameterFraction,headRollDeg:options.headRollDeg,
      camera:{ frame:vector2(options.camera.frame),center:vector2(options.camera.center),
        anglesDeg:vector3(options.camera.anglesDeg),scale:options.camera.scale },
      paint:paintOptions(options.paint),
    },
  };
  rawOptions(next.options);
  return next;
}
