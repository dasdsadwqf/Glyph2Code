type Mode = 'embedded' | 'table';

interface EdgeBar {
  value: number;
  x: number;
  y: number;
  thickness: number;
  color: string;
}

export interface BioFabricBarData {
  frame: [number, number];
  mode: Mode;
  edge: string;
  bars: EdgeBar[];
}

export function barGeometry(mode: Mode, bar: EdgeBar) {
  const length = Math.max(0, bar.value);
  if (mode === 'embedded') {
    return { x: bar.x - length / 2, y: bar.y, width: length, height: bar.thickness };
  }
  return { x: bar.x, y: bar.y - length, width: bar.thickness, height: length };
}
