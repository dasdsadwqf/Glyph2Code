type Pair = readonly [number, number];
type Matrix = readonly [Pair, Pair];
type Side = 'left' | 'right';
type Category = 0 | 1;
const categories = [0, 1] as const;

export interface PairedOccurrenceRecord {
  paired: Matrix;
  unpaired: Matrix;
}

export interface PairedOccurrenceLayout {
  left: number;
  right: number;
  barWidth: number;
  top: number;
  gap: Pair;
  pixelsPerUnit: number;
  tailRadius: number;
  tailAngle: number;
  tailAspect?: number;
  palette: readonly [red: string, green: string, gray: string];
  quadraticTails?: { linkInset: number };
}

export interface PairedOccurrenceData {
  frame: Pair;
  layout: PairedOccurrenceLayout;
  inputKind: 'record' | 'display-proxy';
  record: PairedOccurrenceRecord | null;
}

const validNumber = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const pair = (v: unknown): v is Pair => Array.isArray(v) && v.length === 2 && v.every(validNumber);
const matrix = (v: unknown): v is Matrix => Array.isArray(v) && v.length === 2 && v.every(pair);

function tail(x: number, y: number, amount: number, side: Side, category: Category, radius: number, angle: number, aspect: number) {
  const xDirection = side === 'left' ? 1 : -1;
  const yDirection = category === 0 ? -1 : 1;
  const innerY = category === 0 ? y : y+amount;
  const centerY = innerY + yDirection*radius;
  const outer = radius+amount;
  const sweep = xDirection*yDirection > 0 ? 1 : 0;
  const xEnd = (r: number) => x + xDirection*aspect*r*Math.sin(angle);
  const yEnd = (r: number) => centerY - yDirection*r*Math.cos(angle);
  const outerStartY = centerY-yDirection*outer;
  return `M ${x} ${innerY} A ${radius*aspect} ${radius} 0 0 ${sweep} ${xEnd(radius)} ${yEnd(radius)} L ${xEnd(outer)} ${yEnd(outer)} A ${outer*aspect} ${outer} 0 0 ${1-sweep} ${x} ${outerStartY} Z`;
}

// Reconstructs the quadratic cap from CooccurViewer's published rendering rule.
function quadraticTail(x: number, y: number, amount: number, side: Side, category: Category,
  length: number, angle: number, aspect: number) {
  const direction = side === 'left' ? 1 : -1;
  const vertical = category === 0 ? -1 : 1;
  const cosine = Math.cos(angle), sine = Math.sin(angle);
  const returnLength = length + amount * sine / (1 + cosine);
  return `M ${x} ${y} q ${direction * length} 0 ${direction * length * (1 + cosine)} ${vertical * length * sine * aspect}` +
    ` l ${direction * amount * sine} ${-vertical * amount * cosine}` +
    ` q ${-direction * returnLength * cosine} ${-vertical * returnLength * sine * aspect}` +
    ` ${-direction * returnLength * (1 + cosine)} ${-vertical * returnLength * sine * aspect} Z`;
}

export function pairedOccurrenceGeometry(data: PairedOccurrenceData) {
  if (!data || !['display-proxy','record'].includes(data.inputKind) || !pair(data.frame) ||
      data.frame.some(v => v <= 0 || v > 4096)) {
    throw new Error('Paired flow ribbons require an independent canvas and explicit record type');
  }
  const o = data.layout;
  const aspect = o?.tailAspect ?? 1;
  if (!o || ![o.left,o.right,o.barWidth,o.top,o.pixelsPerUnit,o.tailRadius,o.tailAngle].every(validNumber) ||
      !pair(o.gap) || o.gap.some(v=>v<0) || o.left < 0 || o.right > data.frame[0] ||
      o.top < 0 || o.barWidth <= 0 || o.pixelsPerUnit <= 0 ||
      o.tailRadius <= 0 || o.tailRadius > 4*Math.max(...data.frame) || !validNumber(aspect) || aspect < .2 || aspect > 4 ||
      o.right-o.left <= 2*o.barWidth || o.tailAngle <= 0 || o.tailAngle >= 90 ||
      !Array.isArray(o.palette) || o.palette.length !== 3 || o.palette.some(v => !/^#[0-9a-f]{6}$/i.test(v))) {
    throw new Error('Invalid paired flow ribbon layout or color palette');
  }
  const record = data.record;
  if (record === null && data.inputKind === 'display-proxy') throw new Error('Display proxy requires a visible proportion');
  if (record !== null && (!record || !matrix(record.paired) || !matrix(record.unpaired) ||
      [...record.paired.flat(),...record.unpaired.flat()].some(v=>v<0))) {
    throw new Error('Paired and unpaired quantities require finite nonnegative 2×2 values');
  }
  const bars: { side: Side; category: Category; x: number; y: number; height: number }[] = [];
  const links: { from: Category; to: Category; yLeft: number; yRight: number; height: number; points: string }[] = [];
  const caps: { side: Side; category: Category; path: string }[] = [];
  const inset = o.quadraticTails?.linkInset ?? o.barWidth;
  if (!validNumber(inset) || inset <= 0 || inset > o.barWidth) throw new Error('Paired flow ribbon connection extends beyond endpoint bar');
  const bounds = [o.left+inset,o.right-inset];
  const capLength = (bounds[1] - bounds[0]) * .15;
  const tailAngle = o.tailAngle * Math.PI / 180;
  const status = record === null ? 'unknown'
    : ![...record.paired.flat(),...record.unpaired.flat()].some(Boolean) ? 'empty'
      : data.inputKind === 'record' ? 'observed' : 'display-estimate';
  if (status === 'empty' || !record) return { status, bars, links, caps, bounds };
  const starts = [
    [[0,0],[0,0]],
    [[0,0],[0,0]],
  ];
  const sides = ['left','right'] as const;
  for (const side of categories) {
    let y = o.top;
    const x = side === 0 ? o.left : o.right-o.barWidth;
    for (const category of categories) {
      const a = side === 0 ? record.paired[category][0] : record.paired[0][category];
      const b = side === 0 ? record.paired[category][1] : record.paired[1][category];
      const [first,second,unpaired] = [a,b,record.unpaired[side][category]].map(v=>v*o.pixelsPerUnit);
      const height = first+second+unpaired;
      if (!Number.isFinite(height) || (height > 0 && y+height === y) || y+height>data.frame[1] ||
          (a>0 && first===0) || (b>0 && second===0) ||
          (record.unpaired[side][category]>0 && unpaired===0)) {
        throw new Error('Paired flow ribbon scale exceeds canvas bounds or numeric precision');
      }
      const start = category === 0 ? y+unpaired : y;
      starts[side][category] = [start,start+first];
      if (height>0) bars.push({side:sides[side],category,x,y,height});
      if (unpaired>0) {
        const path = o.quadraticTails
          ? quadraticTail(bounds[side], category===0 ? y : y+height, unpaired, sides[side], category, capLength, tailAngle, aspect)
          : tail(bounds[side], category===0 ? y : y+first+second, unpaired, sides[side], category, o.tailRadius, tailAngle, aspect);
        caps.push({side:sides[side],category,path});
      }
      y += height+o.gap[side];
    }
  }
  for (const from of categories) for (const to of categories) {
    const height=record.paired[from][to]*o.pixelsPerUnit;
    if (height===0) continue;
    const yLeft=starts[0][from][to],yRight=starts[1][to][from];
    const [xLeft,xRight]=bounds;
    links.push({from,to,yLeft,yRight,height,
      points:`${xLeft},${yLeft} ${xRight},${yRight} ${xRight},${yRight+height} ${xLeft},${yLeft+height}`});
  }
  links.sort((a,b)=>a.height-b.height);
  return { status, bars, links, caps, bounds };
}
