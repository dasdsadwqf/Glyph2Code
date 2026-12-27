/** Station along the ribbon, then center and half-width for each colored band. */
export type StressSection = [number, number, number, number, number];

interface StressRibbon {
  angle: number;
  colors: [string, string];
  borders: [string, string];
  sections: StressSection[];
  wall?: 'inner' | 'outer';
  strokeWidth?: number;
}

export interface StressStreamlineData extends StressRibbon {
  frame: [number, number];
}

interface StressStreamlineBundle {
  frame: [number, number];
  ribbons: StressRibbon[];
}

export type StressStreamlineExample = StressStreamlineData | StressStreamlineBundle;

export function stressStreamlineRibbons(data: StressStreamlineExample) {
  return 'ribbons' in data ? data.ribbons : [data];
}

export function stressStreamlinePaths(data: StressRibbon) {
  const heading = data.angle * Math.PI / 180;
  const cos = Math.cos(heading);
  const sin = Math.sin(heading);
  const ordered = [...data.sections].sort(([a], [b]) => a - b);

  function band(center: 1 | 3, width: 2 | 4) {
    const edge = (section: StressSection, side: number) => {
      const along = section[0];
      const across = section[center] + side * Math.max(0, section[width]);
      return `${(along * cos - across * sin).toFixed(2)},${(along * sin + across * cos).toFixed(2)}`;
    };
    if (!ordered.length) return '';
    const left = ordered.map(section => edge(section, -1));
    const right = [...ordered].reverse().map(section => edge(section, 1));
    return `M${[...left, ...right].join(' L')} Z`;
  }
  return { outer: band(1, 2), inner: band(3, 4) };
}

export function stressStreamlineViewport(frame: [number, number], models: readonly {
  ribbon: StressRibbon; geometry: ReturnType<typeof stressStreamlinePaths>;
}[]) {
  let left = 0, top = 0, right = frame[0], bottom = frame[1];
  for (const {ribbon, geometry} of models) {
    const margin = (ribbon.strokeWidth ?? 2.5) / 2 + 1;
    for (const path of [geometry.outer, geometry.inner]) {
      for (const [, x, y] of path.matchAll(/[ML]([^ ,]+),([^ ]+)/g)) {
        left = Math.min(left, Math.floor(Number(x) - margin));
        top = Math.min(top, Math.floor(Number(y) - margin));
        right = Math.max(right, Math.ceil(Number(x) + margin));
        bottom = Math.max(bottom, Math.ceil(Number(y) + margin));
      }
    }
  }
  return [left, top, right - left, bottom - top] as const;
}
