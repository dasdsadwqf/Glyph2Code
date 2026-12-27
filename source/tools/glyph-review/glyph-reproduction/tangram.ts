export type TangramRatio = 'area' | 'side' | 'average';
export interface TangramSide { size: number; share: number }
export type TangramData =
  | { mode: 'ratio'; figure: number; mapping: TangramRatio; ratio: number; aspect: number }
  | { mode: 'engagement' | 'flow'; figure: number; angle: number; sides: TangramSide[] }
  | { mode: 'duration'; figure: number; duration: number; guides: { width: number; share: number }[] };

const unit = (n: number) => Number.isFinite(n) ? Math.min(1,Math.max(0,n)) : 0;

export function tangramRatio(value: number, mapping: TangramRatio) {
  const ratio = unit(value);
  if (mapping === 'side') return ratio;
  return mapping === 'area' ? Math.sqrt(ratio) : (ratio + Math.sqrt(ratio))/2;
}

export function projectTangramPair(sides: readonly TangramSide[], mapping: TangramRatio) {
  return sides.map(({ size, share }) => {
    const outer = 40*Math.sqrt(unit(size));
    return { outer, inner: outer*tangramRatio(share,mapping) };
  });
}

export function splitTriangle(width: number, height: number, upper: boolean) {
  const x = width/2;
  const y = height/2;
  return upper ? `${-x},${y} ${-x},${-y} ${x},${-y}` : `${-x},${y} ${x},${y} ${x},${-y}`;
}

export function flowTriangle(size: number, positive: boolean) {
  const side = positive ? 1 : -1;
  const extent = size/Math.sqrt(2);
  return `${side*.25},${-extent} ${side*(extent+.25)},0 ${side*.25},${extent}`;
}
