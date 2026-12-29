import { annularPath, polar } from '../_shared/smartadp.ts';

type Pair = readonly [number, number];
export interface FluxFlowRecord {
  participatingUsers: number | null;
  sentimentScore: number | null;
  anomalyScore: number | null;
  startTime: number | null;
  endTime: number | null;
}

export interface FluxFlowOptions {
  usersDomain: Pair;
  radiusRange: Pair;
  sentimentDomain: Pair;
  anomalyDomain: Pair;
  clockDomain: Pair;
}

interface Layout {
  frame: Pair;
  center: Pair;
  outlineWidth: number;
  outlineColor: string;
}

interface FluxFlowDisplay {
  outerRadius: number | null;
  sentimentRadius: number;
  clockAngles: Pair | null;
  anomalyColor: string | null;
  timeColor: string;
  sentimentColor: string | null;
  compoundOutline?: boolean;
  linearCutout?: true;
  timeline?: {x: number; y: number; width: number; height: number; fill: string};
}

export type FluxFlowInput = {inputKind: 'record'; record: FluxFlowRecord; options: FluxFlowOptions}
  | {inputKind: 'display-proxy'; sourceKey: string; record: null; layout: Layout; display: FluxFlowDisplay};

const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const validPair = (p: Pair) => p?.length === 2 && p.every(finite);
const validColor = (color: string | null) => color === null || /^#[\da-f]{6}$/i.test(color);
const domain = (pair: Pair) => validPair(pair) && pair[1] > pair[0] && finite(pair[1] - pair[0]);

function normalize(value: number | null, extent: Pair, label: string) {
  if (value === null) return null;
  if (!finite(value) || value < extent[0] || value > extent[1]) throw new Error(`${label} is outside the specified range.`);
  return (value - extent[0]) / (extent[1] - extent[0]);
}

function blend(a: string, b: string, weight: number) {
  return '#' + [1, 3, 5].map(i => {
    const low = parseInt(a.slice(i, i+2), 16), high = parseInt(b.slice(i, i+2), 16);
    return Math.round(low + weight * (high - low)).toString(16).padStart(2, '0');
  }).join('');
}

function projectRecord(record: FluxFlowRecord, options: FluxFlowOptions) {
  if (Object.values(options).some(extent => !domain(extent)) || options.usersDomain[0] < 0 || options.radiusRange[0] < 7) {
    throw new Error('Specify an increasing numeric domain and valid outer radius range.');
  }
  if (record.participatingUsers !== null && !Number.isSafeInteger(record.participatingUsers)) {
    throw new Error('Participating user count must be an integer.');
  }
  const count = normalize(record.participatingUsers, options.usersDomain, 'Participating users');
  const sentiment = normalize(record.sentimentScore, options.sentimentDomain, 'Sentiment score');
  const anomaly = normalize(record.anomalyScore, options.anomalyDomain, 'Anomaly score');
  const start = normalize(record.startTime, options.clockDomain, 'Start time');
  const end = normalize(record.endTime, options.clockDomain, 'End time');
  if (start !== null && end !== null && end < start) throw new Error('Thread cannot end before it starts.');

  const outerRadius = count === null ? null : options.radiusRange[0] + count * (options.radiusRange[1] - options.radiusRange[0]);
  const sentimentColor = sentiment === null ? null : sentiment <= .5
    ? blend('#d73027', '#ffffbf', 2 * sentiment) : blend('#ffffbf', '#1a9850', 2 * sentiment - 1);
  const anomalyColor = anomaly === null ? null : blend('#fff7bc', '#54278f', anomaly);
  const clockAngles: Pair | null = start === null || end === null ? null : [360 * start - 90, 360 * end - 90];
  const size = Math.max(120, 2 * (options.radiusRange[1] + 4));
  if (!finite(size)) throw new Error('Radius range exceeds the display frame.');
  const layout: Layout = {frame:[size,size], center:[size/2,size/2], outlineWidth:1.5, outlineColor:'#010202'};
  const display: FluxFlowDisplay = {outerRadius, sentimentRadius:5.5, clockAngles, anomalyColor,
    timeColor:anomalyColor ? blend(anomalyColor, '#ffffff', .6) : '#eeeeee', sentimentColor};
  return {layout,display};
}

function validateDisplay(layout: Layout, display: FluxFlowDisplay) {
  const rgba = [layout.outlineColor, display.anomalyColor, display.sentimentColor, display.timeColor,
    display.timeline?.fill ?? null];
  const radius = display.outerRadius;
  if (!validPair(layout.frame) || layout.frame.some(v => v <= 0) || !validPair(layout.center)
    || !finite(layout.outlineWidth) || layout.outlineWidth < 0 || rgba.some(c => !validColor(c))
    || !finite(display.sentimentRadius) || display.sentimentRadius < 0
    || radius !== null && (!finite(radius) || radius <= display.sentimentRadius)
    || display.clockAngles && (!validPair(display.clockAngles) || display.clockAngles[0] > display.clockAngles[1]
      || display.clockAngles[1] - display.clockAngles[0] > 360)) throw new Error('Invalid thread geometry or color.');
  if (display.timeline && (![display.timeline.x, display.timeline.y, display.timeline.width, display.timeline.height].every(finite)
    || display.timeline.width < 0 || display.timeline.height < 0)) throw new Error('Invalid timeline slice.');
}

type CompoundPaint = {
  clockBackground: string;
  sentiment: string;
  sentimentRim: string;
  anomaly: string;
  outline: string;
  timelineJoin?: string;
};

function linearCutoutPaint(layout: Layout, display: FluxFlowDisplay): CompoundPaint | undefined {
  const {outerRadius, sentimentRadius, clockAngles, timeline} = display;
  if (!display.linearCutout || outerRadius === null || !clockAngles || !timeline ||
      !display.sentimentColor || !display.anomalyColor) return;
  const [start,end] = clockAngles;
  const span = end - start;
  const half = layout.outlineWidth / 2;
  if (half <= 0 || sentimentRadius <= 2 * half || outerRadius - sentimentRadius <= 2 * half) return;

  const shift = (radius: number) => Math.asin(half / radius) * 180 / Math.PI;
  if (Math.min(span,360 - span) <= 2 * shift(sentimentRadius + half)) return;
  const [cx,cy] = layout.center;
  const point = (radius: number, bearing: number, offset = 0) => {
    const angle = bearing * Math.PI / 180;
    const c = Math.cos(angle), s = Math.sin(angle);
    return `${cx + radius * c - offset * s} ${cy + radius * s + offset * c}`;
  };
  const arc = (radius: number, bearing: number, large: number, sweep: number) =>
    `A ${radius} ${radius} 0 ${large} ${sweep} ${point(radius,bearing)}`;
  const disk = (radius: number) => `M ${point(radius,-90)} ${arc(radius,90,1,1)} ${arc(radius,-90,1,1)} Z`;
  const sector = (inner: number, outer: number, a: number, b: number) => {
    const near = shift(inner), far = shift(outer);
    return `M ${point(outer,a+far)} ${arc(outer,b-far,+(b-a-2*far>180),1)} L ${point(inner,b-near)}
            ${arc(inner,a+near,+(b-a-2*near>180),0)} Z`;
  };
  const innerEdge = sentimentRadius - half, outerEdge = outerRadius + half;
  const coreEdge = sentimentRadius + half, insetEdge = outerRadius - half;
  const large = +(360 - span > 180);
  // The line-sequence window uses asymmetric radial joins between the rim and the time sector.
  const outline = `M ${point(outerEdge,end)} ${arc(outerEdge,start,large,1)}
    L ${point(outerEdge,start,half)} L ${point(innerEdge,start,half)} L ${point(innerEdge,start)}
    ${arc(innerEdge,end,large,0)} L ${point(innerEdge,end,-half)} L ${point(outerEdge,end,-half)} Z
    M ${point(outerRadius,end)} L ${point(outerRadius,end,half)} L ${point(sentimentRadius,end,half)}
    L ${point(sentimentRadius,end)} L ${point(coreEdge,end)} ${arc(coreEdge,start,large,1)}
    L ${point(sentimentRadius,start)} L ${point(sentimentRadius,start,-half)} L ${point(outerRadius,start,-half)}
    L ${point(outerRadius,start)} L ${point(insetEdge,start)} ${arc(insetEdge,end,large,0)} Z`;
  const joinAngle = shift(outerEdge);
  return {
    clockBackground: sector(coreEdge,outerRadius,start,end),
    sentiment: disk(sentimentRadius),
    sentimentRim: `${disk(coreEdge)} ${disk(innerEdge)}`,
    anomaly: sector(coreEdge,insetEdge,end,start+360),
    outline,
    timelineJoin: `M ${point(outerEdge,-joinAngle)} L ${cx + outerRadius} ${timeline.y}
      V ${timeline.y + timeline.height} L ${point(outerEdge,joinAngle)} ${arc(outerEdge,-joinAngle,0,0)} Z`,
  };
}

function compoundOutlinePaint(layout: Layout, display: FluxFlowDisplay): CompoundPaint | undefined {
  const { outerRadius: outer, sentimentRadius: inner, clockAngles } = display;
  const half = layout.outlineWidth / 2;
  if (!display.compoundOutline || outer === null || !clockAngles ||
    !display.sentimentColor || !display.anomalyColor || half === 0 ||
    inner <= 2 * half || outer - inner <= 2 * half) return undefined;

  const [start, end] = clockAngles;
  const span = end - start;
  const shift = (radius: number, inset: number) => 180 / Math.PI * Math.asin(inset / radius);
  const margin = 2 * shift(inner - half, half);
  if (span <= margin || 360 - span <= margin) return undefined;

  const [x, y] = layout.center;
  const xy = (r: number, angle: number) => {
    const point = polar(x, y, r, angle);
    return `${point.x} ${point.y}`;
  };
  const disk = (r: number) => `M ${xy(r,-90)} A ${r} ${r} 0 1 1 ${xy(r,90)} A ${r} ${r} 0 1 1 ${xy(r,-90)} Z`;
  const outsideClock = (small: number, large: number, inset: number) => {
    const a = shift(large, inset), b = shift(small, inset);
    const outerFlag = +(360 - span - 2 * a > 180);
    const innerFlag = +(360 - span - 2 * b > 180);
    return `M ${xy(large,end+a)} A ${large} ${large} 0 ${outerFlag} 1 ${xy(large,start-a)} L ${xy(small,start-b)} A ${small} ${small} 0 ${innerFlag} 0 ${xy(small,end+b)} Z`;
  };
  // The PDF paints the sentiment ring once, then repeats its non-clock edge in the compound outline.
  return {
    clockBackground: disk(outer),
    sentiment: disk(inner),
    sentimentRim: `${disk(inner + half)} ${disk(inner - half)}`,
    anomaly: outsideClock(inner + half, outer, 0),
    outline: `${outsideClock(inner - half, outer + half, -half)} ${outsideClock(inner + half, outer - half, half)}`,
  };
}

export function fluxFlowThreadGeometry(input: FluxFlowInput) {
  const {layout,display} = input.inputKind==='record' ? projectRecord(input.record,input.options) : input;
  validateDisplay(layout,display);
  const {outerRadius: outer, sentimentRadius: inner, clockAngles} = display;
  let timePath = '', rimPath = '';
  const span = clockAngles ? clockAngles[1] - clockAngles[0] : 0;
  if (outer !== null && clockAngles && span > 0 && span < 360) {
    const [x,y] = layout.center, [start,end] = clockAngles;
    timePath = annularPath(x,y,outer,0,start,end);
    const xy = (r: number, heading: number) => {
      const p = polar(x,y,r,heading);
      return `${p.x} ${p.y}`;
    };
    rimPath = `M ${xy(inner,end)} L ${xy(outer,end)} A ${outer} ${outer} 0 ${+(span<180)} 1 ${xy(outer,start)} L ${xy(inner,start)}`;
  }
  const compoundPaint = input.inputKind === 'display-proxy'
    ? linearCutoutPaint(layout,display) ?? compoundOutlinePaint(layout,display)
    : undefined;
  return {...layout,...display,timePath,rimPath,fullClock:span===360, ...(compoundPaint ? { compoundPaint } : {})};
}
