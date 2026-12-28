export interface HaviorTopic {
  label: string[];
  tone: number;
  countRange: [number, number];
  palette: 'overview' | 'detail';
  state: 'normal' | 'active' | 'selected' | 'excluded';
  frame: [number, number, number, number];
  center: [number, number];
  radii: [number, number];
  fontSize: number;
}

export function projectTopic(data: HaviorTopic) {
  const tone = Math.min(1, Math.max(0, data.tone));
  const [x, y] = data.center;
  const [rx, ry] = data.radii;
  const points = [[0, -1], [1, -.5], [1, .5], [0, 1], [-1, .5], [-1, -.5]]
    .map(([dx, dy]) => `${x + dx! * rx},${y + dy! * ry}`).join(' ');
  const palettes = {
    overview: { light: [249, 250, 252], dark: [25, 44, 56] },
    detail: { light: [251, 250, 255], dark: [27, 44, 58] },
    excluded: { light: [223, 222, 227], dark: [160, 166, 174] },
  };
  const { light, dark } = palettes[data.state === 'excluded' ? 'excluded' : data.palette];
  const fillChannels = light.map((value, i) => Math.round(value + (dark[i]! - value) * tone));
  const fill = `rgb(${fillChannels.join(', ')})`;
  const outline = { normal: '#343b40', active: '#cf3b25', selected: '#ea9217', excluded: '#a6a7a9' }[data.state];
  const text = data.state === 'excluded' ? '#8b8c90' : tone > .56 ? '#ffffff' : '#121619';
  return { points, fill, outline, text, strike: data.state === 'excluded',
    strokeWidth: ry * (data.state === 'selected' || data.state === 'active' ? .086 : .026) };
}
