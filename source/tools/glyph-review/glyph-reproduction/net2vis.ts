export interface LayerPort {
  center: number;
  height: number;
  referenceResolution: number;
  resolution: number;
}

export interface Net2VisData {
  frame: [number, number];
  x: number;
  referenceWidth: number;
  referenceChannels: number;
  channels: number;
  widthScale: number;
  heightScale: number;
  heightByChannels?: number;
  kind: string;
  input: LayerPort[];
  output: LayerPort[];
  notch?: { depth: number; bias: number };
  fill: string;
  stroke: string;
  strokeWidth: number;
  pattern?: 'hatch' | 'checkerboard' | 'dots';
  patternOrigin?: [number, number];
}

type Point = [number, number];

export function layerOutline(data: Net2VisData): Point[] {
  const width = Math.max(.1, data.referenceWidth + (data.channels - data.referenceChannels) * data.widthScale);
  const left = data.x;
  const right = left + width;
  const face = (x: number, ports: LayerPort[], inward: number): Point[] => {
    const spans = ports.map(port => {
      const resolutionDelta = (port.resolution - port.referenceResolution) * data.heightScale;
      const channelDelta = (data.channels - data.referenceChannels) * (data.heightByChannels ?? 0);
      const half = Math.max(.1, port.height + resolutionDelta + channelDelta) / 2;
      return { top: port.center - half, bottom: port.center + half };
    });
    const [first, second] = spans;
    if (!second) return [[x, first.top], [x, first.bottom]];
    const { depth, bias } = data.notch ?? { depth: .25, bias: .5 };
    const gap = second.top - first.bottom;
    if (gap <= 0) return [[x, first.top], [x, Math.max(first.bottom, second.bottom)]];
    return [
      [x, first.top], [x, first.bottom],
      [x + inward * width * depth, first.bottom + gap * bias],
      [x, second.top], [x, second.bottom],
    ];
  };
  const input = face(left, data.input, 1);
  return [input[0], ...face(right, data.output, -1), ...input.slice(1).reverse()];
}
