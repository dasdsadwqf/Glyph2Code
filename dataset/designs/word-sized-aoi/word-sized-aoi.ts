type Point = readonly [number, number];
type Box = readonly [x: number, y: number, width: number, height: number];
type Affine = readonly [sx: number, 0, 0, sy: number, tx: number, ty: number];
type Mode = 'arc' | 'matrix';
type DirectionConvention = 'row-source-forward-above';

type Area = { id: string; label: string; color: string };
type Pair = { from: string; to: string };
type WeightedPair = Pair & { count: number | null };
type ObservedPair = Pair & { gray: number };
type Node = Area & { center: Point; radius: Point };
type ArcStyle = { rise: number; handle: number; width: number };
type ObservedArc = ObservedPair & ArcStyle;
type Panel = { box: Box; border: string; borderWidth: number };

export interface WordSizedAoiRecord {
  id: string;
  areas: readonly Area[];
  transitions: readonly WeightedPair[];
}

export interface WordSizedAoiOptions {
  maxTransitionCount: number;
  directionConvention?: DirectionConvention;
}

interface SourceFrame {
  frame: Point;
  nativeToViewport: Affine;
  panel: Panel;
  contextRule?: Box;
  directionConvention?: DirectionConvention;
}

interface MatrixStyle {
  columnEdges: readonly number[];
  rowEdges: readonly number[];
  verticalRule: Point;
  horizontalRule: Point;
}

export type WordSizedAoiDisplay =
  | { inputKind: 'display-proxy'; mode: 'arc'; record: null;
      display: SourceFrame & { areas: readonly Node[]; arcs: readonly ObservedArc[] } }
  | { inputKind: 'display-proxy'; mode: 'matrix'; record: null;
      display: SourceFrame & { areas: readonly Area[]; matrix: MatrixStyle & { cells: readonly ObservedPair[] } } };

export type WordSizedAoiData = WordSizedAoiDisplay | {
  inputKind: 'record'; mode: Mode; record: WordSizedAoiRecord; options: WordSizedAoiOptions;
};

type State = 'observed' | 'source-blank' | 'known' | 'zero' | 'unknown' | 'unspecified';
type Value = { state: State; count: number | null; paint: string };
type Cell = Value & Pair & { box: Box; row: number; column: number };
type Arc = Value & Pair & { path: string; side: 'above' | 'below'; width: number };
type Header = { id: string; axis: 'source' | 'target'; box: Box; paint: string; label: string };

interface Geometry {
  frame: Point;
  transform: string;
  panel: Panel;
  contextRule: Box | null;
  nodes: Node[];
  links: Arc[];
  headers: Header[];
  cells: Cell[];
  rules: Box[];
}

const maxCoordinate = 10_000;
const number = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= maxCoordinate;
const rgb = (v: unknown): v is string => typeof v === 'string' && /^#[\da-f]{6}$/i.test(v);
const label = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const tuple = (v: unknown, length: number) => Array.isArray(v) && v.length === length && [...v].every(number);
const pairKey = (p: Pair) => JSON.stringify([p.from, p.to]);

function gray(v: number): string {
  return '#' + v.toString(16).padStart(2, '0').repeat(3);
}

function areasById(areas: readonly Area[]): Map<string, Area> {
  if (!Array.isArray(areas) || !areas.length || areas.length > 10) throw Error('Specify one to ten AOIs.');
  const result = new Map<string, Area>();
  for (const area of areas) {
    if (!label(area?.id) || !label(area.label) || !rgb(area.color) || result.has(area.id)) {
      throw Error('AOI regions require unique IDs, labels and six-digit colors.');
    }
    result.set(area.id, area);
  }
  return result;
}

function checkPairs(pairs: readonly Pair[], areas: Map<string, Area>): void {
  if (!Array.isArray(pairs) || pairs.length > areas.size ** 2) throw Error('Invalid region transition list.');
  const seen = new Set<string>();
  for (const pair of pairs) {
    if (!areas.has(pair?.from) || !areas.has(pair.to) || pair.from === pair.to) throw Error('Transitions must connect distinct regions.');
    const key = pairKey(pair);
    if (seen.has(key)) throw Error('Duplicate directed region transition.');
    seen.add(key);
  }
}

function checkBox(box: Box): boolean {
  return tuple(box, 4) && box[2] > 0 && box[3] > 0;
}

function sourceFrame(display: SourceFrame): Pick<Geometry, 'frame' | 'transform' | 'panel' | 'contextRule'> {
  const { frame, nativeToViewport: m, panel, contextRule } = display;
  if (!tuple(frame, 2) || !frame.every(v => v > 0) || !panel || !checkBox(panel.box) || !rgb(panel.border) ||
      !number(panel.borderWidth) || panel.borderWidth <= 0 || panel.borderWidth >= Math.min(...panel.box.slice(2)) ||
      (contextRule !== undefined && !checkBox(contextRule))) throw Error('Source frame and outlines must be finite.');
  if (!tuple(m, 6) || m[0] <= 0 || m[3] <= 0 || m[1] !== 0 || m[2] !== 0) throw Error('Source transform requires finite positive scaling and finite translation.');
  return {frame: [...frame], transform: `matrix(${m.join(' ')})`, panel: {...panel,box:[...panel.box]},
    contextRule: contextRule ? [...contextRule] : null};
}

function validEdges(edges: readonly number[], count: number): boolean {
  return tuple(edges, count + 1) && edges.every((value, index) => index === 0 || value > edges[index - 1]);
}

function rowIsSource(convention: DirectionConvention | undefined): boolean {
  if (convention === undefined) return false;
  if (convention === 'row-source-forward-above') return true;
  throw Error('Invalid AOI transition direction convention.');
}

function matrixGeometry(areas: readonly Area[], values: Map<string, Value>, s: MatrixStyle, panel: Panel, blank: State,
  sourceOnRows: boolean):
  Pick<Geometry, 'headers' | 'cells' | 'rules'> {
  const {columnEdges: x, rowEdges: y, verticalRule: v, horizontalRule: h} = s;
  if (!validEdges(x, areas.length) || !validEdges(y, areas.length) || !tuple(v, 2) || !tuple(h, 2) ||
      v[1] <= 0 || h[1] <= 0) throw Error('Matrix rows and columns require ordered boundaries and dividers.');
  const [left, top, w, height] = panel.box;
  const headers: Header[] = areas.flatMap(({id, label, color}, i) => [
    {id, label, axis:sourceOnRows?'target':'source', box:[x[i], top, x[i+1]-x[i], y[0]-top], paint:color},
    {id, label, axis:sourceOnRows?'source':'target', box:[left, y[i], x[0]-left, y[i+1]-y[i]], paint:color},
  ]);
  const cells = areas.flatMap((rowArea, row) => areas.map((columnArea, column): Cell => {
    const pair = sourceOnRows ? {from:rowArea.id,to:columnArea.id} : {from:columnArea.id,to:rowArea.id};
    return {...pair, row, column, box:[x[column],y[row],x[column+1]-x[column],y[row+1]-y[row]],
      ...(values.get(pairKey(pair)) ?? {state:blank,count:null,paint:'#ffffff'})};
  }));
  return {headers, cells, rules:[[v[0]-v[1]/2,top,v[1],height],[left,h[0]-h[1]/2,w,h[1]]]};
}

function arcGeometry(nodes: readonly Node[], pairs: readonly Pair[], values: Map<string, Value>,
  style: (pair: Pair, from: Node, to: Node) => ArcStyle, forwardAbove: boolean): Pick<Geometry, 'nodes' | 'links'> {
  const indexed = new Map(nodes.map(node => [node.id,node]));
  const links = pairs.flatMap((pair): Arc[] => {
    const value = values.get(pairKey(pair))!;
    if (value.state === 'zero') return [];
    const from = indexed.get(pair.from)!, to = indexed.get(pair.to)!;
    const {rise,handle,width} = style(pair,from,to);
    const a = from.center[0] < to.center[0] ? from.center : to.center;
    const b = a === from.center ? to.center : from.center;
    const above = (a === from.center) === forwardAbove;
    if (!number(rise) || !number(handle) || !number(width) || a[0] === b[0] || width <= 0 || handle < 0 || handle > .5 ||
        (above ? rise >= 0 : rise <= 0)) throw Error('Arc position must agree with source and target directions.');
    const dx = (b[0]-a[0])*handle, dy = 4*rise/3;
    return [{...pair,...value,width,side:rise<0?'above':'below',
      path:`M${a[0]} ${a[1]} C${a[0]+dx} ${a[1]+dy} ${b[0]-dx} ${b[1]+dy} ${b[0]} ${b[1]}`}];
  });
  return {nodes:nodes.map(node=>({...node,center:[...node.center],radius:[...node.radius]})),links};
}

function recordValues(record: WordSizedAoiRecord, options: WordSizedAoiOptions): Map<string, Value> {
  if (!label(record?.id)) throw Error('AOI record requires an ID.');
  const areas = areasById(record.areas);
  checkPairs(record.transitions,areas);
  const max = options?.maxTransitionCount;
  if (!Number.isSafeInteger(max) || max <= 0) throw Error('Specify a positive integer upper limit for transition counts.');
  return new Map<string, Value>(record.transitions.map(pair => {
    const {count} = pair;
    if (count !== null && (!Number.isSafeInteger(count) || count < 0 || count > max)) throw Error('Invalid transition count or limit exceeded.');
    if (count === null) return [pairKey(pair),{state:'unknown',count,paint:'#e5e5e5'}];
    const level = count === 0 ? 255 : Math.min(254, Math.round(255 - 207 * count / max));
    return [pairKey(pair),{state:count===0?'zero':'known',count,paint:gray(level)}];
  }));
}

function observedValues(pairs: readonly ObservedPair[], areas: Map<string, Area>): Map<string, Value> {
  checkPairs(pairs,areas);
  return new Map(pairs.map(pair => {
    if (!Number.isInteger(pair.gray) || pair.gray < 0 || pair.gray >= 255) throw Error('Source observation must be a visible gray level.');
    return [pairKey(pair),{state:'observed',count:null,paint:gray(pair.gray)}];
  }));
}

const empty = (): Pick<Geometry,'nodes'|'links'|'cells'|'headers'|'rules'> => ({nodes:[],links:[],cells:[],headers:[],rules:[]});

export function wordSizedAoiGeometry(data: WordSizedAoiData): Geometry {
  if (data?.mode !== 'arc' && data?.mode !== 'matrix') throw Error('Choose an AOI arc diagram or matrix.');
  if (data.inputKind === 'display-proxy') {
    if (data.record !== null || !data.display) throw Error('True count for source observation unknown.');
    const base = {...empty(),...sourceFrame(data.display)};
    const index = areasById(data.display.areas);
    const sourceOnRows = rowIsSource(data.display.directionConvention);
    if (data.mode === 'matrix') {
      const {areas,matrix} = data.display;
      return {...base,...matrixGeometry(areas,observedValues(matrix.cells,index),matrix,base.panel,'source-blank',sourceOnRows)};
    }
    const {areas,arcs} = data.display;
    if (!areas.every((node,i) => tuple(node.center,2) && tuple(node.radius,2) && node.radius.every(r=>r>0) &&
        (i===0 || node.center[0]>areas[i-1].center[0]))) throw Error('Source AOI nodes must run left to right.');
    const inspected = new Map(arcs.map(arc=>[pairKey(arc),arc]));
    return {...base,...arcGeometry(areas,arcs,observedValues(arcs,index),pair=>inspected.get(pairKey(pair))!,sourceOnRows)};
  }
  if (data.inputKind !== 'record') throw Error('Input must be a source observation or raw record.');
  const values = recordValues(data.record,data.options);
  const sourceOnRows = rowIsSource(data.options.directionConvention);
  const {areas,transitions} = data.record;
  const frame: Point = [176,53];
  const panel: Panel = {box:[1,1,174,51],border:'#7d7d7d',borderWidth:1.5};
  const base = {...empty(),frame,panel,transform:'',contextRule:null};
  if (data.mode === 'matrix') {
    const x = Array.from({length:areas.length+1},(_,i)=>1+174*(i+1)/(areas.length+1));
    const y = Array.from({length:areas.length+1},(_,i)=>1+51*(i+1)/(areas.length+1));
    return {...base,...matrixGeometry(areas,values,{columnEdges:x,rowEdges:y,verticalRule:[x[0],1.5],
      horizontalRule:[y[0],1.5]},panel,'unspecified',sourceOnRows)};
  }
  const nodes = areas.map((area,i): Node => ({...area,center:[1+174*(i+1)/(areas.length+1),53/2],radius:[3.4,3.4]}));
  return {...base,...arcGeometry(nodes,transitions,values,(_pair,from,to)=>({
    rise:(sourceOnRows ? -.14 : .14) * (to.center[0]-from.center[0]),handle:.08,width:2,
  }),sourceOnRows)};
}
