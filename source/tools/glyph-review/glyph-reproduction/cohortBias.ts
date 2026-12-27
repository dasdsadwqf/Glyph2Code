export interface CohortNodeData {
  frame: [number,number]; center: [number,number]; radius: number; border: string; borderWidth: number;
  population: number; drift: number; calibration: [number,number,number]; role: 'none'|'baseline'|'focus'; excluded: boolean;
  marker?: { position: [number,number]; width: number; height: number };
}
export interface CohortFilterData {
  frame: [number,number]; center: [number,number]; drift: number; calibration: [number,number,number];
  gate: [number,number]; tab: number; baseWidth: number; gap: number;
  incoming: [number,number]; outgoing: [number,number]; branchSpan: number; excludedShown: boolean; incomingGap?: number;
  outgoingDrift?: number[]; outgoingBaseWidths?: number[]; outgoingCalibration?: [number,number,number][];
}
export interface CohortOverlapData {
  frame: [number,number]; start: [number,number]; width: number; height: number; baseline: number; focus: number;
  intersection: number; strokeWidth: number;
}
const positive = (n: number) => Number.isFinite(n) ? Math.max(0,n) : 0;
const unit = (n: number) => Math.min(1,positive(n));
export function biasColor(value: number, calibration: readonly number[] = []) {
  const t = unit(value);
  const rgb = [153-2*t,153-104*t,153-104*t].map((n,i) => Math.round(Math.max(0,Math.min(255,n+(calibration[i] ?? 0)))));
  return `rgb(${rgb.join(' ')})`;
}
export function cohortNodeGeometry(data: CohortNodeData) {
  const maximum = Math.max(0,data.radius-data.borderWidth/2);
  const marker = data.marker ?? { position: [data.center[0]-data.radius*1.7,data.center[1]], width: data.radius*.4,height: data.radius*1.4 };
  const [x,y] = marker.position;
  const margin = data.borderWidth;
  const left = data.role === 'none' ? 0 : Math.min(0,x-marker.width/2-margin);
  const top = data.role === 'none' ? 0 : Math.min(0,y-marker.height/2-margin);
  const right = data.role === 'none' ? data.frame[0] : Math.max(data.frame[0],x+marker.width/2+margin);
  const bottom = data.role === 'none' ? data.frame[1] : Math.max(data.frame[1],y+marker.height/2+margin);
  return { innerRadius: maximum*Math.sqrt(unit(data.population)), fill: biasColor(data.drift,data.calibration),
    viewport: [left,top,right-left,bottom-top],
    marker, triangle: `${x-marker.width/2},${y-marker.height/2} ${x+marker.width/2},${y} ${x-marker.width/2},${y+marker.height/2}` };
}
export function cohortFilterGeometry(data: CohortFilterData) {
  const [x,y] = data.center, [w,h] = data.gate;
  return { fill: biasColor(data.drift,data.calibration), width: data.baseWidth*(1+4*unit(data.drift)),
    outgoingStyles: Array.from({length: data.excludedShown ? 2 : 1},(_,i) => ({
      fill: biasColor(data.outgoingDrift?.[i] ?? data.drift,data.outgoingCalibration?.[i] ?? data.calibration),
      width: (data.outgoingBaseWidths?.[i] ?? data.baseWidth)*(1+4*unit(data.outgoingDrift?.[i] ?? data.drift)),
    })),
    gate: { x: x-w/2,y: y-h/2,width: w,height: h },
    tab: { x: x-w/2-data.tab,y: y-h/6,width: data.tab,height: h/3 },
    incoming: `M ${data.incoming.join(' ')} L ${x} ${y-h/2-(data.incomingGap ?? data.gap)}`,
    outgoing: data.excludedShown ? [-1,1].map(sign =>
      `M ${x+sign*w} ${y+h/2+data.gap} Q ${x+sign*w} ${(data.outgoing[1]+y)/2} ${x+sign*data.branchSpan} ${data.outgoing[1]}`) :
      [`M ${x} ${y+h/2+data.gap} L ${data.outgoing.join(' ')}`],
  };
}
export function cohortOverlapGeometry(data: CohortOverlapData) {
  const baseline = positive(data.baseline), focus = positive(data.focus);
  const intersection = Math.min(baseline,focus,positive(data.intersection)), union = baseline+focus-intersection;
  const scale = union > 0 ? data.width/union : 0;
  const [x,y] = data.start, h = data.height, b = baseline*scale, f = (baseline-intersection)*scale, end = union*scale;
  return { union,intersection,sharedX: x+f,sharedWidth: intersection*scale,separatorY: y+h,
    outline: `M ${x} ${y} H ${x+b} V ${y+h} H ${x+end} V ${y+2*h} H ${x+f} V ${y+h} H ${x} Z` };
}
