type Pair = [number, number];
type Frame = [number, number, number, number];
interface Base {
  reference: Frame;
  atlasSize: Pair;
  anchor: Pair;
}
export type NetworkTimeseriesData = Base & (
  { mode: 'node'; shape: 'ellipse' | 'rectangle' | 'diamond'; width: number; height: number;
      value: number; saturation: number; lightness: number; outline: number }
  | { mode: 'line' | 'heat' | 'both'; name: string; values: number[]; slope: Pair;
      width: number; height: number; header: number; leftPadding: number }
);

const limit = (value: number, from: number, to: number) =>
  Number.isFinite(value) ? Math.max(from, Math.min(to,value)) : 0;

export function timeSeriesPoints(values: number[], width: number, height: number): Pair[] {
  return values.map((value,i) => [
    width * i / Math.max(1,values.length-1),
    height * (.5 - limit(value,-10,10) / 20),
  ]);
}

export function sampleFill(value: number, [positive,negative]: Pair): string {
  const changed = Math.round(255 - limit(Math.abs(value)*(value>=0 ? positive : negative),0,255));
  return value>=0 ? `rgb(255 ${changed} 0)` : `rgb(${changed} 255 0)`;
}

export function nodeColor(value: number, saturation: number, lightness: number): string {
  return `hsl(${190+110*limit(value,0,1)} ${100*limit(saturation,0,1)}% ${100*limit(lightness,0,1)}%)`;
}
