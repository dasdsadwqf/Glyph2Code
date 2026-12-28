import palette from './piano-palette.json' with { type: 'json' };

export type MaicoMusic =
  | { mode: 'pitch-strip'; bands: [number,number,number][]; palette: string[] }
  | { mode: 'voice-lines'; voices: number[][]; intervals: (number | null)[][]; pitchMax: number };

export function intervalColor(first: number, second: number) {
  const level = Math.min(1, Math.abs(first-second)/12);
  return palette[Math.min(palette.length-1, Math.floor(level*palette.length))];
}
