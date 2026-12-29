import { polar } from './smartadp.ts';

type SourcePoint = readonly [number, number];
type StarVertex = {x: number; y: number};
type SourcePathSegment =
  | {kind: 'line'; to: SourcePoint}
  | {kind: 'cubic'; control1: SourcePoint; control2: SourcePoint; to: SourcePoint};

export interface OrderedStarSourceAxis {
  from: SourcePoint;
  to: SourcePoint;
  color: string;
  strokeWidth: number;
  dash?: SourcePoint;
  seqno?: number;
}

export interface OrderedStarSourceContext {
  seqno: number;
  shape:
    | {kind: 'rect'; bounds: readonly [number, number, number, number]}
    | {kind: 'path'; start: SourcePoint; segments: readonly SourcePathSegment[]; closed?: boolean};
  fill?: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  strokeOpacity?: number;
  lineCap?: 'butt'|'round'|'square';
  lineJoin?: 'miter'|'round'|'bevel';
  dash?: SourcePoint;
  fillRule?: 'nonzero'|'evenodd';
}

type SourceLayer =
  | {kind: 'axis'; index: number; seqno?: number; axis: OrderedStarSourceAxis}
  | {kind: 'context'; seqno: number; paint: OrderedStarSourceContext; path?: string}
  | {kind: 'contour'; seqno?: number};

export interface OrderedStarData {
  values: readonly number[];
  dataClass: string;
  size: readonly [number,number];
  center: readonly [number,number];
  radius: number;
  strokeWidth: number;
  renderStyle?: 'filled-study'|'quality-metrics'|'dosfa'|'source-outline';
  sourceAxes?: readonly OrderedStarSourceAxis[];
  sourceContourSeqno?: number;
  sourceContext?: readonly OrderedStarSourceContext[];
  valueDomains?: readonly (readonly [number,number])[];
  verticalRatio?: number;
  visibleAxes?: readonly number[];
  rotation?: number;
  shapeRendering?: 'crispEdges'|'geometricPrecision';
  nativePixelGrid?: boolean;
  axisOrder?: readonly number[];
  axisAngles?: readonly number[];
  labels?: readonly string[];
  markerRadius?: number;
  markerColor?: string;
  axisStrokeWidth?: number;
  labelFontSize?: number;
  labelOffset?: number;
  showContour?: boolean;
  layoutReference?: boolean;
  reference?: readonly [number,number,number,number];
  atlasSize?: readonly [number,number];
  referenceAtlas?: 'xmdv-star-reference.webp'|'xmdv-brushing-reference.webp'|'dosfa-spacing-reference.webp'|'dosfa-distortion-reference.webp';
}

/** Plot each data-driven segment on the author's one-pixel display grid. */
export function orderedStarPixelPath(center: SourcePoint, axes: readonly {point: StarVertex}[], contour: boolean): string {
  const rows = new Map<number, Set<number>>();
  function segment(start: StarVertex, end: StarVertex) {
    const dx = end.x - start.x, dy = end.y - start.y;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let step = 0; step <= steps; step++) {
      const x = Math.floor(start.x + dx * step / steps);
      const y = Math.floor(start.y + dy * step / steps);
      const pixels = rows.get(y) ?? new Set<number>();
      pixels.add(x);
      rows.set(y, pixels);
    }
  }
  const origin = {x: center[0], y: center[1]};
  for (const [index, axis] of axes.entries()) {
    segment(origin, axis.point);
    if (contour && axes.length > 1) segment(axis.point, axes[(index + 1) % axes.length]!.point);
  }
  const path = [];
  for (const [y, pixels] of Array.from(rows).sort(([a], [b]) => a - b)) {
    const columns = Array.from(pixels).sort((a, b) => a - b);
    let first = columns[0]!, last = first;
    for (const x of columns.slice(1)) {
      if (x > last + 1) {
        const width = last - first + 1;
        path.push(`M${first} ${y}h${width}v1h-${width}z`);
        first = x;
      }
      last = x;
    }
    const width = last - first + 1;
    path.push(`M${first} ${y}h${width}v1h-${width}z`);
  }
  return path.join('');
}

function finiteTuple(value: unknown, length: number): value is readonly number[] {
  return Array.isArray(value) && value.length === length && Array.from(value).every(Number.isFinite);
}

function validColor(value: unknown): boolean {
  return typeof value === 'string' && /^#[\da-f]{6}$/i.test(value);
}

function validDash(dash: unknown): boolean {
  return dash === undefined || (finiteTuple(dash, 2) && dash.every(value => value > 0));
}

function readSourceAxes(axes: readonly OrderedStarSourceAxis[] | undefined): readonly OrderedStarSourceAxis[] {
  if (axes === undefined) return [];
  if (!Array.isArray(axes) || Array.from(axes).some(axis => !axis || !finiteTuple(axis.from, 2)
      || !finiteTuple(axis.to, 2) || !validColor(axis.color) || !Number.isFinite(axis.strokeWidth)
      || axis.strokeWidth <= 0 || !validDash(axis.dash))) {
    throw Error('Supply valid axis endpoints, stroke color and width. Dashed lines require two positive values.');
  }
  return axes;
}

function contextLayer(paint: OrderedStarSourceContext): Extract<SourceLayer, {kind: 'context'}> {
  const invalid = () => Error('Source context requires valid marks and drawing attributes.');
  const validOpacity = (opacity: number | undefined) =>
    opacity === undefined || (Number.isFinite(opacity) && opacity >= 0 && opacity <= 1);
  if (!paint || !paint.shape || (paint.fill === undefined && paint.stroke === undefined)
      || (paint.fill !== undefined && !validColor(paint.fill))
      || (paint.stroke !== undefined && (!validColor(paint.stroke) || paint.strokeWidth === undefined))
      || (paint.strokeWidth !== undefined && (!Number.isFinite(paint.strokeWidth) || paint.strokeWidth <= 0))
      || !validOpacity(paint.fillOpacity) || !validOpacity(paint.strokeOpacity)
      || !validDash(paint.dash)
      || (paint.lineCap !== undefined && !['butt', 'round', 'square'].includes(paint.lineCap))
      || (paint.lineJoin !== undefined && !['miter', 'round', 'bevel'].includes(paint.lineJoin))
      || (paint.fillRule !== undefined && !['nonzero', 'evenodd'].includes(paint.fillRule))) {
    throw invalid();
  }
  const {shape} = paint;
  if (shape.kind === 'rect') {
    const {bounds} = shape;
    if (!finiteTuple(bounds, 4) || bounds[2] <= bounds[0] || bounds[3] <= bounds[1]
        || !Number.isFinite(bounds[2] - bounds[0]) || !Number.isFinite(bounds[3] - bounds[1])) {
      throw invalid();
    }
    return {kind: 'context', seqno: paint.seqno, paint};
  }
  if (shape.kind !== 'path' || !finiteTuple(shape.start, 2)
      || !Array.isArray(shape.segments) || !shape.segments.length
      || (shape.closed !== undefined && typeof shape.closed !== 'boolean')) {
    throw invalid();
  }
  const commands = Array.from(shape.segments, segment => {
    if (!segment || !finiteTuple(segment.to, 2)) throw invalid();
    if (segment.kind === 'line') return `L ${segment.to.join(' ')}`;
    if (segment.kind === 'cubic' && finiteTuple(segment.control1, 2) && finiteTuple(segment.control2, 2)) {
      return `C ${segment.control1.join(' ')} ${segment.control2.join(' ')} ${segment.to.join(' ')}`;
    }
    throw invalid();
  });
  const path = `M ${shape.start.join(' ')} ${commands.join(' ')}${shape.closed ? ' Z' : ''}`;
  return {kind: 'context', seqno: paint.seqno, paint, path};
}

function sourcePaintLayers(d: OrderedStarData, axes: readonly OrderedStarSourceAxis[], showContour: boolean) {
  if (d.sourceContext !== undefined && !Array.isArray(d.sourceContext)) {
    throw Error('Source context must be a list of primitives.');
  }
  const contour: SourceLayer = {kind: 'contour', seqno: d.sourceContourSeqno};
  const layers: SourceLayer[] = axes.map((axis, index) => ({kind: 'axis', index, seqno: axis.seqno, axis}));
  layers.push(...Array.from(d.sourceContext ?? [], contextLayer), contour);
  if (layers.some(layer => layer.kind === 'context' || layer.seqno !== undefined)) {
    const orders = layers.map(layer => layer.seqno);
    if (orders.some(order => !Number.isSafeInteger(order) || order! < 0) || new Set(orders).size !== orders.length) {
      throw Error('Assign distinct drawing orders to axes, context and data outlines.');
    }
    layers.sort((a, b) => a.seqno! - b.seqno!);
  }
  return showContour ? layers : layers.filter(layer => layer.kind !== 'contour');
}

export function orderedStarGeometry(d: OrderedStarData) {
  const quality=d.renderStyle==='quality-metrics',dosfa=d.renderStyle==='dosfa',n=d.values.length;
  const sourceOutline = d.renderStyle === 'source-outline';
  const scaled = dosfa || sourceOutline;
  const sourceAxes = sourceOutline ? readSourceAxes(d.sourceAxes) : undefined;
  let normalized=d.values;
  if(scaled&&d.values.some(v=>typeof v!=='number'||!Number.isFinite(v)))throw Error('Values must be finite in each dimension.');
  if(scaled&&d.valueDomains){
    if(d.valueDomains.length!==n||d.valueDomains.some(v=>v.length!==2||!Number.isFinite(v[0])||!Number.isFinite(v[1])||v[1]<=v[0]))throw Error('Each term frequency dimension needs valid minimum and maximum values.');
    normalized=d.values.map((v,i)=>(v-d.valueDomains![i]![0])/(d.valueDomains![i]![1]-d.valueDomains![i]![0]));
  }
  if(scaled){
    if(!n||normalized.some(v=>typeof v!=='number'||!Number.isFinite(v)||v<0||v>1))throw Error(dosfa&&d.valueDomains?'Term frequencies must fall within each field’s range. Null cannot count as zero.':'Enter relative values in 0–1 for each dimension. Missing data cannot count as zero.');
    if(![...d.center,...d.size,d.radius,d.strokeWidth,d.axisStrokeWidth??d.strokeWidth,d.rotation??0,d.verticalRatio??1].every(v=>typeof v==='number'&&Number.isFinite(v))||(d.verticalRatio??1)<=0||d.radius<=0||d.size.some(v=>v<=0)||d.strokeWidth<0||(d.axisStrokeWidth??d.strokeWidth)<0)throw Error('Invalid star scale, center or stroke width.');
    if(d.axisOrder&&(d.axisOrder.length!==n||new Set(d.axisOrder).size!==n||d.axisOrder.some(v=>!Number.isInteger(v)||v<0||v>=n)))throw Error('Axis order must include each dimension once.');
    if(d.axisAngles&&(d.axisAngles.length!==n||d.axisAngles.some(v=>!Number.isFinite(v))))throw Error('Specify a valid angle per axis.');
    if(d.visibleAxes&&(new Set(d.visibleAxes).size!==d.visibleAxes.length||d.visibleAxes.some(v=>!Number.isInteger(v)||v<0||v>=n)))throw Error('Visible dimensions require valid unique IDs.');
  }
  if(quality){
    if(n!==6||d.values.some(v=>!Number.isFinite(v)))throw new Error('Enter six finite values for the six axes.');
    if(!Number.isFinite(d.radius)||d.radius<=0||d.center.some(v=>!Number.isFinite(v)))throw new Error('Invalid star radius or center.');
    if(d.axisAngles&&(d.axisAngles.length!==n||d.axisAngles.some(v=>!Number.isFinite(v))))throw new Error('Each dimension needs a valid axis angle.');
    if(d.axisOrder&&(d.axisOrder.length!==n||new Set(d.axisOrder).size!==n||d.axisOrder.some(v=>!Number.isInteger(v)||v<0||v>=n)))throw new Error('Axis order must be a permutation of the dimensions without duplicates.');
    if(d.labels&&d.labels.length!==n)throw new Error('Label count must match dimension count.');
  }
  let axes=d.values.map((_,i)=>{
    const index=quality||scaled?(d.axisOrder?.[i]??i):i,source=scaled?normalized:d.values,value=Number.isFinite(source[index])?Math.max(0,Math.min(1,source[index]!)):0;
    const angle=quality||scaled?(d.axisAngles?.[i]??-90+i*360/n)+(scaled?(d.rotation??0):0):-90+i*360/n;
    const end=polar(d.center[0],d.center[1],d.radius,angle),point=polar(d.center[0],d.center[1],d.radius*value,angle);
    if(scaled){end.y=d.center[1]+(end.y-d.center[1])*(d.verticalRatio??1);point.y=d.center[1]+(point.y-d.center[1])*(d.verticalRatio??1);}
    return {index,value,angle,label:d.labels?.[index],end,point};
  });
  if(scaled&&d.visibleAxes)axes=axes.filter(a=>d.visibleAxes!.includes(a.index));
  let viewBox=`0 0 ${d.size[0]} ${d.size[1]}`;
  if(quality&&d.labels?.length){
    const f=d.labelFontSize??d.radius*.2,o=d.labelOffset??f;
    const xs=axes.map(a=>a.end.x+Math.cos(a.angle*Math.PI/180)*o),ys=axes.map(a=>a.end.y+Math.sin(a.angle*Math.PI/180)*o);
    const x=Math.min(0,...xs.map(v=>v-f)),y=Math.min(0,...ys.map(v=>v-f));
    viewBox=`${x} ${y} ${Math.max(d.size[0],...xs.map(v=>v+f))-x} ${Math.max(d.size[1],...ys.map(v=>v+f))-y}`;
  }
  if(dosfa){
    const pad=Math.max(d.strokeWidth,d.axisStrokeWidth??d.strokeWidth)/2+1,points=[{x:d.center[0],y:d.center[1]},...axes.map(a=>a.point)];
    const x=Math.min(0,...points.map(p=>p.x-pad)),y=Math.min(0,...points.map(p=>p.y-pad));
    viewBox=[x,y,Math.max(d.size[0],...points.map(p=>p.x+pad))-x,Math.max(d.size[1],...points.map(p=>p.y+pad))-y].join(' ');
  }
  const geometry = {axes,points:axes.map(({point})=>`${point.x},${point.y}`).join(' '),viewBox};
  return sourceAxes === undefined ? geometry : {
    ...geometry,
    sourceAxes,
    sourceLayers: sourcePaintLayers(d, sourceAxes, d.showContour !== false && axes.length > 1),
  };
}
