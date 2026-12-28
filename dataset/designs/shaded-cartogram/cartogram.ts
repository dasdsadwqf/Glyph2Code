export interface StateCartogram {
  frame: [number, number];
  center: [number, number];
  state: string | null;
  starbucksArea: number;
  mcdonaldsShade: number;
}

export function cartogramChannels(starbucksArea: number, mcdonaldsShade: number) {
  const shade = Math.min(1, Math.max(0, mcdonaldsShade));
  const pale = [230, 250, 228];
  const dark = [0, 173, 85];
  const channels = pale.map((value, i) => Math.round(value + (dark[i] - value) * shade));
  return { radius: 62 * Math.sqrt(Math.max(0, starbucksArea)), fill: `rgb(${channels.join(',')})` };
}
