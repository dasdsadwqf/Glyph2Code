type Point = readonly [number,number];
type ObservedEdge = {normal:Point;limit:number};
type CompoundFace =
  | {geometry:'visible-axis';axis:readonly Point[];completeShortEdge:readonly Point[]|null;topFace:null}
  | {geometry:'clipped-visible-top-face';axis:null;completeShortEdge:null;topFace:null;edges:readonly ObservedEdge[]}
  | {geometry:'complete-visible-top-face';axis:null;completeShortEdge:null;topFace:readonly Point[]};

export type AlignmentFaceObservation = {
  inputKind:'display-proxy';
  record:null;
  frame:Point;
  displaySampling?:'native-pixel-centers';
  observedChannels:{bearing:number;length:number|null;width:number|null;color:string;depth:null};
  display:CompoundFace;
};

export type AlignmentFaceObservationEdits = {bearing?:number;color?:string};

const axial=(value:number)=>(value%180+180)%180;
const rgb=(color:string)=>/^#[\da-f]{6}$/i.test(color);

function clippedFace([width,height]:Point, edges:readonly ObservedEdge[]) {
  if (!Array.isArray(edges)||edges.length<2||edges.length>4) {
    throw Error('裁切顶面需要两到四条观测边。');
  }
  let polygon:Point[]=[[0,0],[width,0],[width,height],[0,height]];
  for (const edge of edges) {
    if (!Array.isArray(edge?.normal)||edge.normal.length!==2||!edge.normal.every(Number.isFinite)||
        !edge.normal.some((value:number)=>value!==0)||!Number.isFinite(edge.limit)) {
      throw Error('顶面观测边需要有限且非零的法向以及有限的偏移。');
    }
    const [a,b]=edge.normal;
    const residual=([x,y]:Point)=>a*x+b*y-edge.limit;
    const next:Point[]=[];
    for (let i=0;i<polygon.length;i++) {
      const p=polygon[i]!;
      const q=polygon[(i+1)%polygon.length]!;
      const start=residual(p),end=residual(q);
      if ((start<0&&end>0)||(start>0&&end<0)) {
        const t=start/(start-end);
        next.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);
      }
      if (end<=0) next.push(q);
    }
    polygon=next;
  }
  const doubleArea=polygon.reduce((sum,[x,y],index)=>{
    const [u,v]=polygon[(index+1)%polygon.length]!;
    return sum+x*v-u*y;
  },0);
  if (polygon.length<3||!Number.isFinite(doubleArea)||doubleArea<=0) {
    throw Error('观测边与固定窗没有有效的顶面交集。');
  }
  return polygon;
}

export function alignmentFaceObservationGeometry(input:AlignmentFaceObservation, edits:AlignmentFaceObservationEdits={}) {
  const {frame,observedChannels:source,display}=input;
  if (input.displaySampling !== undefined && (input.displaySampling !== 'native-pixel-centers' ||
      display.geometry !== 'clipped-visible-top-face' ||
      !Array.isArray(frame) || frame.length !== 2 ||
      frame.some(value=>!Number.isInteger(value) || value < 1 || value > 400))) {
    throw Error('原生像素采样仅用于有量测边的裁切顶面，固定窗每边须为 1 到 400 像素。');
  }
  const bearing=edits.bearing??source.bearing;
  const color=edits.color??source.color;
  if (input.inputKind!=='display-proxy'||input.record!==null||source.depth!==null||frame.length!==2||
      !frame.every(value=>Number.isFinite(value)&&value>0)||!Number.isFinite(source.bearing)||
      !Number.isFinite(bearing)||!rgb(source.color)||!rgb(color)) {
    throw new Error('顶面观察需要有效的固定窗、轴向和填色，未观测深度保持空值。');
  }
  const isAxis=display.geometry==='visible-axis';
  const isWhole=display.geometry==='complete-visible-top-face';
  if (!isWhole&&(source.length!==null||source.width!==null)) {
    throw new Error('部分轴向或裁切顶面必须保留未知的长宽。');
  }
  if (isWhole&&[source.length,source.width].some(value=>value===null||!Number.isFinite(value)||value<=0)) {
    throw new Error('完整可见顶面需要量测的投影长宽。');
  }
  const inFrame=(point:Point)=>point.length===2&&
    point.every((value,index)=>Number.isFinite(value)&&value>=0&&value<=frame[index]);
  if (isAxis&&display.completeShortEdge!==null&&
      (display.completeShortEdge.length!==2||!display.completeShortEdge.every(inFrame))) {
    throw new Error('已观测短边须在固定窗内。');
  }
  const original=isAxis?display.axis:isWhole?display.topFace:clippedFace(frame,display.edges);
  if ((isAxis&&original.length!==2)||(isWhole&&original.length!==4)||!original.every(inFrame)) {
    throw new Error('原图顶面或可见轴段必须在固定窗内。');
  }
  const delta=axial(bearing-source.bearing+90)-90;
  if (delta===0) return {kind:display.geometry,frame,bearing:axial(bearing),color,points:original};
  const mean=(index:0|1)=>original.reduce((sum,point)=>sum+point[index],0)/original.length;
  const origin:Point=[mean(0),mean(1)];
  const radians=delta*Math.PI/180;
  const [cos,sin]=[Math.cos(radians),Math.sin(radians)];
  const points=original.map(([x,y]):Point=>[
    origin[0]+(x-origin[0])*cos-(y-origin[1])*sin,
    origin[1]+(x-origin[0])*sin+(y-origin[1])*cos,
  ]);
  return {kind:display.geometry,frame,bearing:axial(bearing),color,points};
}
