type VowelLevel = 0 | 1 | 2;

export interface PoemVowel {
  frontness: VowelLevel;
  height: VowelLevel;
  rounded: boolean;
}

export interface PoetryRadial {
  frame: [number, number];
  center: [number, number];
  step: number;
  mode: 'height-color' | 'frontness-color';
  vowels: PoemVowel[];
}

const heightColors = ['#e57e25', '#7f8c8d', '#00aeef'];
const frontnessColors = ['#c03a2b', '#7f8c8d', '#2b3990'];

export function poetryPoint(data: PoetryRadial, slot: number, radius: number) {
  const angle = slot * Math.PI / 6 - Math.PI / 2;
  return {
    x: data.center[0] + radius * Math.cos(angle),
    y: data.center[1] + radius * Math.sin(angle),
  };
}

export function poetryNodes(data: PoetryRadial) {
  const heightColor = data.mode === 'height-color';
  return data.vowels.slice(0, 12).map(({ frontness, height, rounded }, slot) => {
    const radius = (1 + (heightColor ? frontness : height)) * data.step;
    return { ...poetryPoint(data, slot, radius), rounded,
      fill: heightColor ? heightColors[height] : frontnessColors[frontness] };
  });
}
