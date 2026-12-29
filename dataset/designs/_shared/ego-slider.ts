export const densityColors = ['#fafafc', '#dadaeb', '#bcbddc', '#9d9ac8', '#7b7bb2', '#6a52a2', '#57368f', '#422877'] as const;
export const alterNames = ['Added', 'Weakened', 'Unchanged', 'Strengthened'] as const;
export const alterColors = ['#a2cd40', '#80b1d3', '#c9c9ca', '#f47f72'] as const;
export const egoCore = 10;
export const egoSquare = 40;

export interface EgoSnapshot {
  mode: 'pie' | 'bars';
  densityShade: number;
  firstExtent: number;
  secondExtent: number;
  alters: number[];
  ego: string;
  year: number;
  schematic?: boolean;
}

export type EgoTransitionMode = 'band' | 'tilt' | 'hatch' | 'parallel';
export interface EgoTransition {
  mode: EgoTransitionMode;
  strength: number;
  amount: number;
  marks: number;
  shares: number[];
}
export interface EgoAlternative {
  mode: 'opacity' | 'diverging' | 'side-bars';
  density: number;
  first: number;
  second: number;
  radius: number;
  alters: number[];
}
export const schematicDensityColors = ['#f9f9fb','#e5e6ef','#cacee1','#aeb2d2','#9998bd',
  '#7c7eb0','#6a5d9c','#645597','#432f69'] as const;
export const schematicAlterColors = ['#98c456','#74a2be','#c9caca','#e37871'] as const;

const positive = (value: number) => Number.isFinite(value) ? Math.max(0, value) : 0;

export function projectEgoRing(firstExtent: number, secondExtent: number, alters: readonly number[]) {
  const first = egoCore * (1 + positive(firstExtent));
  const second = egoCore * (1 + positive(secondExtent));
  const amounts = alterNames.map((_, index) => positive(alters[index]));
  const total = amounts.reduce((sum, amount) => sum + amount, 0);
  const sectors = [];
  let start = -90;
  if (first > egoCore && total > 0) {
    for (const [index, amount] of amounts.entries()) {
      if (amount === 0) continue;
      const end = start + 360 * amount / total;
      sectors.push({ index, start, end });
      start = end;
    }
  }
  return { first, second, sectors };
}

export function projectEgoBars(firstExtent: number, secondExtent: number, alters: readonly number[]) {
  return {
    first: egoSquare * positive(firstExtent),
    second: egoSquare * positive(secondExtent),
    heights: alterNames.map((_, index) => egoSquare * Math.min(1, positive(alters[index]))),
  };
}

type Stroke = { x1: number; y1: number; x2: number; y2: number; width: number; color: string; dash?: boolean };
const transitionPalette = ['#32649b','#4887ad','#88bed1','#c3dbe5','#f2f2f2','#fcd2ba','#eb9f85','#d26355','#a7292f'];

export function transitionStrokes(mode: EgoTransitionMode, amount: number, strength: number,
  marks: number, shares: readonly number[]): Stroke[] {
  const width = positive(amount);
  if (mode === 'band') {
    const color = transitionPalette[Math.round(Math.max(-4, Math.min(4, strength))) + 4];
    return [{ x1: 0, y1: 0, x2: 100, y2: 0, color, width: width || 1, dash: width === 0 }];
  }
  const slope = Math.tan(Math.max(-80, Math.min(80, strength)) * Math.PI / 180);
  if (mode === 'tilt') {
    return [{ x1: 0, y1: 50*slope, x2: 100, y2: -50*slope, width, color: '#d3d4d5' }];
  }
  if (mode === 'hatch') {
    const count = Math.min(100, Math.round(positive(marks)));
    return Array.from({ length: count }, (_, i) => {
      const x = (i + .5) * 100 / count;
      return { x1: x-width*slope/2, x2: x+width*slope/2, y1: width/2, y2: -width/2,
        width: .94, color: '#c3c4c6' };
    });
  }
  const sizes = ['#d6756e','#d3d4d5','#7198b2'].map((color, i) => ({ color, width: positive(shares[i]) }));
  let edge = -sizes.reduce((total, stroke) => total + stroke.width, 0)/2;
  return sizes.map((stroke) => {
    const y = edge + stroke.width/2;
    edge += stroke.width;
    return { x1: 0, x2: 100, y1: y, y2: y, ...stroke };
  });
}
