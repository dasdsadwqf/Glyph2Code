import { annularPath } from '../_shared/smartadp.ts';
import { demoWizPublicationCoverage } from './demowiz-progress-sampling.ts';

type Pair = readonly [number, number];
export type BusTransferDirection = 'incoming' | 'outgoing' | null;
export type BusTransferFlow = { kind: 'ratio'; share: number | null } |
  { kind: 'counts'; routeTransfers: number | null; totalTransfers: number | null };

export interface BusTransferContext {
  connection: { from: Pair; to: Pair; width: number; color: string };
  enclosure: { origin: Pair; size: Pair; radius: number; width: number; dash: Pair; color: string };
}

export interface BusTransferShareDisplay {
  center: Pair;
  radius: number;
  startDegrees: number;
  sweepDegrees: number;
  route: string;
  direction: BusTransferDirection;
  baseColor: string;
  highlightColor: string;
  context: BusTransferContext;
}

export type BusTransferShareInput = { frame: Pair } & (
  | { inputKind: 'display-proxy'; record: null; display: BusTransferShareDisplay }
  | { inputKind: 'record'; record: { route: string | null; direction: BusTransferDirection; flow: BusTransferFlow } }
);

const palette = {
  outgoing: { baseColor: '#ffebcc', highlightColor: '#ffd078' },
  incoming: { baseColor: '#dcebc7', highlightColor: '#adde77' },
  unknown: { baseColor: '#dedee3', highlightColor: '#9595a0' },
} as const;

function numeric(value: number, low: number, high: number, field: string) {
  if (!Number.isFinite(value) || value < low || value > high) throw new RangeError(`Invalid ${field}`);
}

function tuple(value: Pair, field: string) {
  if (!Array.isArray(value) || value.length !== 2) throw new RangeError(`Invalid ${field}`);
  value.forEach(n => numeric(n, -16384, 16384, field));
}

function color(value: string) {
  if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) throw new RangeError('Invalid display color');
}

function count(value: number) {
  if (!Number.isSafeInteger(value) || value < 0) throw new RangeError('Invalid transfer count');
}

function checkedShare(flow: BusTransferFlow): number | null {
  if (flow.kind === 'ratio') {
    if (flow.share !== null) numeric(flow.share, 0, 1, 'transfer share');
    return flow.share;
  }
  if (flow.kind !== 'counts') throw new RangeError('Invalid transfer input');
  const { routeTransfers, totalTransfers } = flow;
  if (routeTransfers !== null) count(routeTransfers);
  if (totalTransfers !== null) count(totalTransfers);
  if (routeTransfers === null || totalTransfers === null) return null;
  if (routeTransfers > totalTransfers) throw new RangeError('Route transfers exceed the selected transfer pool');
  return totalTransfers === 0 ? null : routeTransfers / totalTransfers;
}

function validateDirection(direction: BusTransferDirection) {
  if (direction !== null && direction !== 'incoming' && direction !== 'outgoing') {
    throw new RangeError('Invalid transfer direction');
  }
}

export function busTransferConnectionStrips(connection: BusTransferContext['connection'], [w,h]: Pair) {
  const [[x0,y],[x1,y1]] = [connection.from, connection.to];
  if (y !== y1 || x1 <= x0 || !Number.isSafeInteger(w) || !Number.isSafeInteger(h)) {
    throw new RangeError('Publication connection needs a horizontal vector and integer frame');
  }
  const top = y - connection.width / 2, bottom = y + connection.width / 2;
  const coverage = demoWizPublicationCoverage([[x0,top],[x1,top],[x1,bottom],[x0,bottom]], [0,0,w,h]);
  const colorValue = Number.parseInt(connection.color.slice(1),16);
  const channels = [colorValue >> 16 & 255,colorValue >> 8 & 255,colorValue & 255];
  const result: { x:number; y:number; width:number; fill:string }[] = [];
  for (let row = Math.max(0,Math.floor(top)); row < Math.min(h,Math.ceil(bottom)); row++) {
    for (let x = 0; x < w;) {
      const level = coverage[row * w + x];
      let end = x + 1;
      while (end < w && coverage[row * w + end] === level) end++;
      if (level !== 0) {
        const fill = '#' + channels.map(value => Math.round(255 + (value - 255) * level / 255).toString(16).padStart(2,'0')).join('');
        result.push({ x, y:row, width:end - x, fill });
      }
      x = end;
    }
  }
  return result;
}

function contextGeometry(context: BusTransferContext, frame: Pair) {
  const { connection, enclosure } = context;
  tuple(connection.from, 'connection start');
  tuple(connection.to, 'connection end');
  tuple(enclosure.origin, 'enclosure origin');
  tuple(enclosure.size, 'enclosure size');
  tuple(enclosure.dash, 'dash');
  [connection.color, enclosure.color].forEach(color);
  [connection.width, enclosure.width, ...enclosure.dash].forEach(n => numeric(n, .001, 1024, 'context stroke'));
  const [x,y] = enclosure.origin, [w,h] = enclosure.size;
  const r = enclosure.radius, right = x + w, bottom = y + h;
  numeric(r, .01, Math.min(w, h) / 2, 'context corner radius');
  // The PDF's rounded enclosure starts at the lower-right tangent and proceeds left.
  // Starting at the same tangent preserves dash phase at the clipped vertical sides.
  const k = r * (4 * (Math.SQRT2 - 1) / 3);
  const d = `M ${right-r} ${bottom} L ${x+r} ${bottom} C ${x+r-k} ${bottom} ${x} ${bottom-r+k} ${x} ${bottom-r} ` +
    `L ${x} ${y+r} C ${x} ${y+r-k} ${x+r-k} ${y} ${x+r} ${y} L ${right-r} ${y} ` +
    `C ${right-r+k} ${y} ${right} ${y+r-k} ${right} ${y+r} L ${right} ${bottom-r} ` +
    `C ${right} ${bottom-r+k} ${right-r+k} ${bottom} ${right-r} ${bottom} Z`;
  return { connectionStrips: busTransferConnectionStrips(connection,frame), enclosure, d };
}

export function busTransferShareGeometry(input: BusTransferShareInput) {
  const { frame } = input;
  tuple(frame, 'frame');
  frame.forEach(n => numeric(n, 16, 8192, 'frame size'));
  const source = input.inputKind === 'display-proxy';
  if (source && input.record !== null) throw new RangeError('A source display cannot manufacture transfer counts');
  const { route, direction } = source ? input.display : input.record;
  if (route !== null && (typeof route !== 'string' || route.trim() === '' || route.length > 120)) throw new RangeError('Invalid route');
  validateDirection(direction);
  const style = source ? input.display : palette[direction ?? 'unknown'];
  [style.baseColor, style.highlightColor].forEach(color);
  const center = source ? input.display.center : [frame[0] / 2, frame[1] / 2] as const;
  tuple(center, 'center');
  const radius = source ? input.display.radius : Math.min(...frame) * .39;
  numeric(radius, .01, 8192, 'radius');
  const start = source ? input.display.startDegrees : 180;
  numeric(start, -360, 360, 'start angle');
  if (source) numeric(input.display.sweepDegrees, 0, 360, 'observed sweep');
  const share = source ? input.display.sweepDegrees / 360 : checkedShare(input.record.flow);
  const sweepDegrees = share === null ? null : share * 360;
  const highlightFull = share === 1;
  const highlight = sweepDegrees === null || sweepDegrees === 0 || highlightFull ? '' :
    annularPath(...center, radius, 0, start, start + sweepDegrees);
  return { frame, center, radius, share, sweepDegrees, route, direction, highlight, highlightFull,
    state: share === null ? 'unknown' : 'ready', baseColor: style.baseColor, highlightColor: style.highlightColor,
    context: source ? contextGeometry(input.display.context,frame) : null };
}
