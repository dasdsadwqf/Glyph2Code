type Point = [number,number];
type Branch = [number,number,number,number];
type TemplateLayer = { opacity: number; contours: readonly (readonly Point[])[] };

export type FieldSketch = {
  frame: Point;
  tail: Point;
  bearing: number;
  length: number;
  strength: number;
  ink: string;
  shape: { kind:'arrow'; bend:number; width:number; back:number; spread:number; headTurn?:number }
    | { kind:'fork'; first:Branch; second:Branch }
    | { kind:'template'; layers: readonly TemplateLayer[] };
};

type Stroke = { start:Point; control:Point; end:Point; thin:number; thick:number };

export function fieldSketchStrokes(data: FieldSketch): Stroke[] {
  const size = Math.max(0,data.strength)*data.length;
  const end: Point = [size,0];
  const point = (x:number,y:number): Point => [x*size,y*size];
  if (data.shape.kind === 'template') return [];
  if (data.shape.kind === 'fork') {
    return [data.shape.first,data.shape.second].map(([x,y,bend,width]) => ({
      start:point(x,y),control:point((1+x)/2,y*.5+bend),end,thin:width*size*.33,thick:width*size,
    }));
  }
  const { bend,width,back,spread,headTurn = 0 } = data.shape;
  const turn = Math.atan2(-bend,.5)+headTurn;
  const c = Math.cos(turn), s = Math.sin(turn);
  const stem: Stroke = { start:[0,0],control:point(.5,bend),end,thin:.09*width*size,thick:width*size };
  const wings = [-1,1].map(side => {
    const start = point(1-back*c-side*spread*s,-back*s+side*spread*c);
    return { start,control:[(start[0]+size)/2,start[1]/2] as Point,end,thin:width*size*.31,thick:width*size*.91 };
  });
  return [stem,...wings];
}

export function fieldStrokePath(stroke: Stroke) {
  const { start,control,end,thin,thick } = stroke;
  const steps = 18;
  const edges = Array.from({length:steps+1},(_,i) => {
    const t = i/steps, u=1-t;
    const x=u*u*start[0]+2*u*t*control[0]+t*t*end[0];
    const y=u*u*start[1]+2*u*t*control[1]+t*t*end[1];
    const dx=u*(control[0]-start[0])+t*(end[0]-control[0]);
    const dy=u*(control[1]-start[1])+t*(end[1]-control[1]);
    const half=(u*thin+t*thick)/2;
    const scale=half/Math.max(.0001,Math.hypot(dx,dy));
    return [[x-dy*scale,y+dx*scale],[x+dy*scale,y-dx*scale]] as [Point,Point];
  });
  const outline=[...edges.map(edge=>edge[0]),...edges.reverse().map(edge=>edge[1])];
  return 'M'+outline.map(p=>p.join(',')).join(' L')+'Z';
}

export function fieldSketchMarks(data: FieldSketch) {
  const { shape } = data;
  if (shape.kind === 'template') {
    const size = Math.max(0, data.strength) * data.length;
    return shape.layers.flatMap(layer => layer.contours.length ? [{
      paths: layer.contours.map(contour => 'M' + contour.map(([x, y]) => [x * size, y * size].join(',')).join(' L') + 'Z'),
      opacity: layer.opacity,
      fillRule: 'evenodd' as const,
    }] : []);
  }
  return fieldSketchStrokes(data).map(stroke => ({
    paths: [fieldStrokePath(stroke)], opacity: undefined, fillRule: undefined,
  }));
}

export function fieldSketchViewport(data: FieldSketch, paths: readonly string[]) {
  const angle = data.bearing * Math.PI / 180;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  let left = 0, top = 0, right = data.frame[0], bottom = data.frame[1];
  for (const path of paths) for (const pair of path.slice(1,-1).split(' L')) {
    const [x,y] = pair.split(',').map(Number);
    const px = data.tail[0] + x * cos - y * sin;
    const py = data.tail[1] + x * sin + y * cos;
    left = Math.min(left, Math.floor(px - 1));
    top = Math.min(top, Math.floor(py - 1));
    right = Math.max(right, Math.ceil(px + 1));
    bottom = Math.max(bottom, Math.ceil(py + 1));
  }
  return [left,top,right-left,bottom-top];
}

