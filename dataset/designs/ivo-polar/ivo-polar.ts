const cuts = [0,78.75,168.75,258.75,360];
const sectors = cuts.slice(0,-1).map((start,index) => ({index,start,end:cuts[index+1]}));

export function ivoWedges(values: readonly (number|null)[], radius: number) {
  return sectors.flatMap(sector => {
    const code = Math.max(0,Math.min(255,Math.round(Number(values[sector.index])||0)));
    return code ? [{ ...sector,radius: radius*code/255,fill: `rgb(0,${code},${code})` }] : [];
  });
}

export function ivoUnknownSectors(values: readonly (number|null)[]) {
  return sectors.filter(({index}) => values[index]===null);
}

export type IvoNativeProjection = {
  center: readonly [number, number];
  clip: readonly [number, number, number, number];
  barScale: number;
  outlineRadius: number;
};

export type IvoObservedContext = Pick<IvoNativeProjection, 'center' | 'outlineRadius'> & {
  values: readonly (number | null)[];
};

type NativePoint = readonly [number, number];
export type IvoNativeEdge = readonly [NativePoint, NativePoint];
export type IvoNativeStroke = {endpoints: IvoNativeEdge; halfWidth: number};
export type IvoNativeRefinement = {
  rimProfile: readonly [number, number, number, number] | null;
  maskedEdges: readonly IvoNativeStroke[] | null;
  rimOverBars?: boolean;
};

type IvoWedgeRun = { y: number; x0: number; x1: number; channel: number; fill: string };

export function ivoNativeViewBox({ clip, center, barScale, outlineRadius }: IvoNativeProjection): [number, number, number, number] {
  const [left, top, right, bottom] = [Math.ceil(clip[0]), Math.ceil(clip[1]), Math.ceil(clip[2]), Math.ceil(clip[3])] as const;
  if (!clip.every(Number.isFinite) || !center.every(Number.isFinite) ||
      !Number.isFinite(barScale) || barScale <= 0 || !Number.isFinite(outlineRadius) || outlineRadius <= 0 ||
      right <= left || bottom <= top) throw new Error('Native GPUVis projection requires a valid crop, center and positive radius');
  return [left+0, top+0, right-left, bottom-top];
}

/** Generate the visible unoccluded portions of the paper's graph edge layer. */
export function ivoNativeLinePath(segments: readonly IvoNativeEdge[], projection: IvoNativeProjection,
  measured: readonly IvoNativeStroke[] = []): string {
  const [left, top, width, height] = ivoNativeViewBox(projection);
  const start = [left, top], end = [left + width, top + height];
  const marks = new Set<number>();
  const line = ([a, b]: IvoNativeEdge, halfWidth?: number) => {
    if (!a.every(Number.isFinite) || !b.every(Number.isFinite)) throw new Error('GPUVis link endpoints must have finite coordinates');
    const major = Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]) ? 1 : 0;
    const minor = 1 - major;
    const [first, last] = a[major] <= b[major] ? [a, b] : [b, a];
    const steps = last[major] - first[major];
    if (!steps) return;
    const from = Math.max(start[major]!, Math.ceil(first[major]));
    const to = Math.min(end[major]! - 1, Math.floor(last[major]));
    for (let position = from; position <= to; position++) {
      const center = first[minor]! + (last[minor]! - first[minor]!) * (position - first[major]) / steps;
      const firstSide = halfWidth === undefined ? Math.round(center) : Math.ceil(center - halfWidth);
      const lastSide = halfWidth === undefined ? firstSide : Math.floor(center + halfWidth);
      for (let side = Math.max(firstSide, start[minor]!); side <= Math.min(lastSide, end[minor]! - 1); side++) {
        const x = major === 0 ? position : side;
        const y = major === 0 ? side : position;
        marks.add((y - top) * width + x - left);
      }
    }
  };
  for (const endpoints of segments) line(endpoints);
  for (const {endpoints, halfWidth} of measured) {
    if (!Number.isFinite(halfWidth) || halfWidth < .5 || halfWidth > 1) throw new Error('Invalid GPUVis link width');
    line(endpoints, halfWidth);
  }
  return [...marks].sort((a, b) => a - b).map(offset =>
    `M${left + offset % width} ${top + Math.floor(offset / width)}h1v1h-1Z`).join('');
}

/** Each run covers the original texels whose sample positions fall inside a data sector. */
export function ivoNativeWedgeRuns(values: readonly (number|null)[], projection: IvoNativeProjection): IvoWedgeRun[] {
  const [left, top, width, height] = ivoNativeViewBox(projection);
  const {center: [cx, cy], barScale} = projection;
  const x0 = Math.max(left, Math.ceil(cx - barScale));
  const x1 = Math.min(left + width, Math.ceil(cx + barScale + 1));
  const y0 = Math.max(top, Math.ceil(cy - barScale));
  const y1 = Math.min(top + height, Math.ceil(cy + barScale + 1));
  const wedges = ivoWedges(values, barScale);
  const runs: IvoWedgeRun[] = [];
  for (let y = y0; y < y1; y++) {
    let open: IvoWedgeRun | undefined;
    for (let x = x0; x < x1; x++) {
      const angle = (Math.atan2(y-cy, x-cx) * 180 / Math.PI + 360) % 360;
      const distance = Math.hypot(x-cx, y-cy);
      const wedge = wedges.find(w => angle >= w.start && angle < w.end && distance <= w.radius);
      if (!wedge) {
        open = undefined;
      } else if (open?.channel === wedge.index) {
        open.x1 = x + 1;
      } else {
        open = {y, x0:x, x1:x+1, channel:wedge.index, fill:wedge.fill};
        runs.push(open);
      }
    }
  }
  return runs;
}
