import palette from './chartseer-palette.json' with { type: 'json' };

type Field = keyof typeof palette;
export const chartPalette = palette;

export interface ChartSeerData {
  frame: [number, number];
  center: [number, number];
  mark: 'P' | 'B' | 'C' | 'L';
  author: '1' | '2' | '3' | 'x';
  fields: Field[];
  selected: boolean;
  occluded?: boolean;
}

export function chartSectors(fields: readonly Field[]) {
  return fields.map((field,i) => ({
    field, color: palette[field],
    start: -90+i*360/fields.length, end: -90+(i+1)*360/fields.length,
  }));
}

export function sectorArc(cx: number, cy: number, radius: number, start: number, end: number) {
  const point = (degree: number) => {
    const angle = degree*Math.PI/180;
    return `${cx+radius*Math.cos(angle)},${cy+radius*Math.sin(angle)}`;
  };
  return `M${point(start+3)} A${radius},${radius} 0 ${end-start>180?1:0} 1 ${point(end-3)}`;
}
