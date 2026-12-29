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
    throw Error('Clipped top face requires two to four observed edges.');
  }
  let polygon:Point[]=[[0,0],[width,0],[width,height],[0,height]];
  for (const edge of edges) {
    if (!Array.isArray(edge?.normal)||edge.normal.length!==2||!edge.normal.every(Number.isFinite)||
        !edge.normal.some((value:number)=>value!==0)||!Number.isFinite(edge.limit)) {
      throw Error('Observed top face edges require finite nonzero normals and finite offsets.');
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
    throw Error('No valid top face intersection between observed edges and the fixed window.');
  }
  return polygon;
}

export function alignmentFaceObservationGeometry(input:AlignmentFaceObservation, edits:AlignmentFaceObservationEdits={}) {
  const {frame,observedChannels:source,display}=input;
  if (input.displaySampling !== undefined && (input.displaySampling !== 'native-pixel-centers' ||
      display.geometry !== 'clipped-visible-top-face' ||
      !Array.isArray(frame) || frame.length !== 2 ||
      frame.some(value=>!Number.isInteger(value) || value < 1 || value > 400))) {
    throw Error('Native sampling requires a cropped top with measured edges and a fixed window of 1 to 400 pixels per side.');
  }
  const bearing=edits.bearing??source.bearing;
  const color=edits.color??source.color;
  if (input.inputKind!=='display-proxy'||input.record!==null||source.depth!==null||frame.length!==2||
      !frame.every(value=>Number.isFinite(value)&&value>0)||!Number.isFinite(source.bearing)||
      !Number.isFinite(bearing)||!rgb(source.color)||!rgb(color)) {
    throw new Error('Top face observations require a valid fixed window, axis and fill. Leave unobserved depth null.');
  }
  const isAxis=display.geometry==='visible-axis';
  const isWhole=display.geometry==='complete-visible-top-face';
  if (!isWhole&&(source.length!==null||source.width!==null)) {
    throw new Error('Keep unknown lengths and widths unspecified for partial axes or clipped top faces.');
  }
  if (isWhole&&[source.length,source.width].some(value=>value===null||!Number.isFinite(value)||value<=0)) {
    throw new Error('Visible full top face requires measured projected dimensions.');
  }
  const inFrame=(point:Point)=>point.length===2&&
    point.every((value,index)=>Number.isFinite(value)&&value>=0&&value<=frame[index]);
  if (isAxis&&display.completeShortEdge!==null&&
      (display.completeShortEdge.length!==2||!display.completeShortEdge.every(inFrame))) {
    throw new Error('Observed short edge must fit within the fixed window.');
  }
  const original=isAxis?display.axis:isWhole?display.topFace:clippedFace(frame,display.edges);
  if ((isAxis&&original.length!==2)||(isWhole&&original.length!==4)||!original.every(inFrame)) {
    throw new Error('Keep the source top face and visible axis segments inside the fixed window.');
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
