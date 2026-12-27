type Segment = [start: number, end: number, shift: number, widthRatio: number];
type Line = { drift: number; segments: Segment[]; wobble?: number[]; inkWidth?: number; opacity?: number };
interface LineFamily {
  angle: number;
  spacing: number;
  phase: number;
  width: number;
  color: string;
  lines: Line[];
}
interface TextureFrame {
  frame: [number, number];
  background: string;
  reference?: { frame: [number, number, number, number]; size: [number, number] };
}
export type TextureData = TextureFrame & (
  | { mode: 'points'; color: string; radius: number; stroke: number; dx: number; dy: number; firstY: number;
      rows: { x: number; dy: number; marks: [number, number, number][] }[] }
  | { mode: 'lines'; families: LineFamily[] }
);

export function texturePoints(data: Extract<TextureData,{ mode: 'points' }>, variation: number) {
  return data.rows.flatMap((row,index) => row.marks.map(([column,dX,dY]) => [
    row.x + column*data.dx + dX*variation,
    data.firstY + index*data.dy + (dY+row.dy)*variation,
  ]));
}

export function textureLines(data: Extract<TextureData,{ mode: 'lines' }>, variation: number) {
  return data.families.flatMap(family => {
    const angle = family.angle*Math.PI/180;
    const x = Math.cos(angle);
    const y = Math.sin(angle);
    return family.lines.flatMap((line,index) => line.segments.map(([start,end,shift,ratio]) => {
      const center = family.phase + family.spacing*index + variation*(line.drift+shift);
      const steps = line.wobble ?? [0,0];
      const points = steps.map((wobble,i) => {
        const along = start+(end-start)*i/(steps.length-1);
        const normal = center+wobble*variation;
        return `${along*x-normal*y},${along*y+normal*x}`;
      }).join(' ');
      return { points, width: (line.inkWidth ? line.inkWidth*family.width/.12 : family.width)*ratio,
        opacity: line.opacity ?? 1, color: family.color };
    }));
  });
}
