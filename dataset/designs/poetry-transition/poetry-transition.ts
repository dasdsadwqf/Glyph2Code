import type { PoemVowel } from '../_shared/poetry-radial';

type Point = { x: number; y: number };

export interface PoetryTransition {
  frame: [number, number];
  origin: [number, number];
  step: [number, number];
  mode: 'turbulence' | 'beat' | 'highlight' | 'endpoints';
  phase: number;
  vowels: PoemVowel[];
}

const pointKey = ({ frontness, height }: PoemVowel) => frontness * 3 + height;
const point = (layout: PoetryTransition, x: number, y: number): Point => ({
  x: layout.origin[0] + x * layout.step[0],
  y: layout.origin[1] + y * layout.step[1],
});

export function transitionLayout(data: PoetryTransition) {
  const last = data.vowels.length - 1;
  const phase = Math.max(0, Math.min(data.phase, last));
  const nodes = [...new Map(data.vowels.map((vowel, index) => [pointKey(vowel), {
    key: pointKey(vowel),
    ...point(data, vowel.frontness, vowel.height),
    start: index === 0,
    end: index === last,
  }])).values()];
  if (nodes.length) {
    const first = nodes.find(node => node.key === pointKey(data.vowels[0]));
    if (first) first.start = true;
  }
  const segments = data.vowels.slice(1).map((to, index) => {
    const from = data.vowels[index];
    const a = point(data, from.frontness, from.height);
    const b = point(data, to.frontness, to.height);
    const loop = pointKey(from) === pointKey(to);
    const animated = data.mode === 'turbulence' || data.mode === 'beat';
    const dx = Math.abs(from.frontness - to.frontness);
    const dy = Math.abs(from.height - to.height);
    let cx = (from.frontness + to.frontness) / 2;
    let cy = (from.height + to.height) / 2;
    if (data.mode !== 'turbulence') {
      if (dx === 0 && (dy === 2 || from.frontness === 0)) cx -= .25;
      if (dy === 0 && from.height < 2) cy -= from.height === 0 ? .26 : .24;
      if (dx === 2 && dy === 2) { cx += .20; cy -= .20; }
    }
    const control = point(data, cx, cy);
    const loopHeight = data.step[1] * (animated ? .28 : .42);
    const loopWidth = data.step[0] * .46;
    const path = loop
      ? `M${a.x},${a.y} C${a.x-loopWidth},${a.y-loopHeight} ${a.x+loopWidth},${a.y-loopHeight} ${a.x},${a.y}`
      : `M${a.x},${a.y} Q${control.x},${control.y} ${b.x},${b.y}`;
    const at = (t: number): Point => {
      const u = 1-t;
      if (loop) {
        return { x: a.x+3*u*t*(t-u)*loopWidth, y: a.y-3*u*t*loopHeight };
      }
      return { x: u*u*a.x+2*u*t*control.x+t*t*b.x, y: u*u*a.y+2*u*t*control.y+t*t*b.y };
    };
    const count = Math.max(3, Math.round((loop ? 15 : Math.hypot(b.x-a.x,b.y-a.y))/3.2));
    const key = `${Math.min(pointKey(from),pointKey(to))}:${Math.max(pointKey(from),pointKey(to))}`;
    return { a, b, from, to, index, loop, path, at, key, dots: Array.from({ length: count + 1 }, (_, i) => {
      const t = i/count;
      return { ...at(t), t };
    }) };
  });
  const frequencies = new Map<string, number>();
  for (const edge of segments) frequencies.set(edge.key, (frequencies.get(edge.key) ?? 0)+1);
  const edges = segments.map(edge => ({ ...edge, count: frequencies.get(edge.key) ?? 1 }));
  const activeIndex = Math.min(edges.length-1, Math.floor(phase));
  return {
    nodes, edges, phase,
    active: edges[activeIndex]?.at(phase-activeIndex) ?? nodes[0],
    activeRounded: data.vowels[Math.round(phase)]?.rounded ?? false,
  };
}
