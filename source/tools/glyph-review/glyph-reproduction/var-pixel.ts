import palette from './var-pixel-palette.json' with { type: 'json' };

type Rgb = [number, number, number];
type Distribution = Array<[colorIndex: number, proportion: number]>;

export interface DimensionProfile {
  columns: number;
  bands: number;
  distribution: Distribution[];
  selectedDistribution: Distribution[];
  selection: number[];
  context: { offset: Rgb; gain: number };
}

export interface VarPixelInstance {
  dimension: number;
  opacity: number;
  frame: [number, number, number, number];
}

interface PixelOptions {
  selectionShift?: number;
  colorGain?: number;
}

const mix = (a: number, b: number, amount: number) => a + (b-a)*amount;
const channel = (value: number) => Math.round(Math.max(0, Math.min(255, value)));

function meanColor(distribution: Distribution) {
  return distribution.reduce<Rgb>((color, [index, weight]) => {
    const stop = palette[index] ?? [0, 0, 0];
    return [color[0]+weight*stop[0], color[1]+weight*stop[1], color[2]+weight*stop[2]];
  }, [0, 0, 0]);
}

export function pixelCells(profile: DimensionProfile, opacity: number, options: PixelOptions = {}) {
  const alpha = Math.max(0, Math.min(1, opacity));
  const strength = Math.min(1, alpha*2);
  const shift = Math.round(options.selectionShift ?? 0);
  const colorGain = options.colorGain ?? 1;
  return profile.distribution.map((distribution, index) => {
    const x = Math.floor(index/profile.bands);
    const y = index % profile.bands;
    const selected = profile.selection[x-shift] ?? 0;
    const base = meanColor(distribution);
    const selectedDistribution = shift === 0 && profile.selectedDistribution[index]?.length
      ? profile.selectedDistribution[index] : distribution;
    const highlighted = meanColor(selectedDistribution);
    const color = base.map((value, i) => {
      const context = Math.max(0, Math.min(255, value*profile.context.gain+profile.context.offset[i]));
      const obscured = alpha <= .5 ? mix(value, context, strength) : context*(2-2*alpha);
      return channel(colorGain*mix(obscured, mix(value, highlighted[i], strength), selected));
    }) as Rgb;
    return { x, y, color };
  });
}
