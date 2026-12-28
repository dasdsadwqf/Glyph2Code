export type ValueDelta = {
  frame: [number, number];
  set: string;
  part: 'low' | 'high' | 'difference';
  value: number;
  mark: { kind: 'bar'; x: number; width: number; baseline: number; scale: number }
      | { kind: 'slope'; center: [number, number]; length: number; thickness: number };
};

export function valueBar(value: number, baseline: number, scale: number) {
  const offset = value * scale;
  return { y: baseline - Math.max(0, offset), height: Math.abs(offset) };
}

export function valueSlope(value: number, center: [number, number], length: number) {
  const angle = value * Math.PI / 180;
  const dx = Math.cos(angle) * length / 2;
  const dy = Math.sin(angle) * length / 2;
  const [x, y] = center;
  return [x - dx, y + dy, x + dx, y - dy] as const;
}
