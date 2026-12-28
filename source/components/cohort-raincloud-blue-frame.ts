type Axis = { x0: number; x1: number; baselineY: number };
type Rectangle = { x: number; y: number; width: number; height: number };
type BlendRegion = { x: number; y: number; width: number; fill: string };

interface Display {
  inputKind: string;
  frame: [number, number];
  colors: [string, string];
  borderColor: string;
  background: string;
  distributions: [{ densitySamples?: number[] }, { densitySamples?: number[] }];
  publication?: {
    axes: [Axis, Axis];
    overlap: Axis;
    frame: Rectangle & { strokeWidth: number };
    rug: Rectangle[];
    height: number;
  };
}

/** Apply one independently synthesized CMYK overlap sample to a full-width blue support. */
export function sampledBlueFrame(data: Display): BlendRegion[] {
  const calibratedBlue = '#44a8de';
  const calibratedFrame = '#231f20';
  if (data.inputKind !== 'display-proxy' || !data.publication || data.background !== '#ffffff' ||
      data.colors[0] !== calibratedBlue || data.borderColor !== calibratedFrame) return [];

  const {axes:[blue, orange], overlap, frame, height, rug} = data.publication;
  const samples = data.distributions[0].densitySamples;
  if (samples?.length !== 257 || !Number.isFinite(height) || height <= 0 || blue.x1 <= blue.x0) return [];

  const row = Math.floor(blue.baselineY);
  const frameTop = frame.y - frame.strokeWidth/2;
  const divisions = 15;
  if (row < 0 || row >= data.frame[1] || row !== Math.floor(frameTop) || frameTop < blue.baselineY) return [];
  // Synthetic DeviceCMYK, /BM /Normal generated independently at 8/15 blue
  // coverage and 6/15 charcoal coverage, with the chart's white paper behind.
  if (Math.floor((blue.baselineY-row)*divisions) !== 8 || Math.floor((frameTop-row)*divisions) !== 9) return [];
  if (frame.y + frame.strokeWidth/2 < row + 1) return [];

  const first = Math.max(0, Math.ceil(Math.max(blue.x0, orange.x1, overlap.x1, frame.x+frame.strokeWidth/2)));
  const last = Math.min(data.frame[0], Math.floor(Math.min(blue.x1, frame.x+frame.width-frame.strokeWidth/2)));
  const result: BlendRegion[] = [];
  const sampleSpacing = (blue.x1-blue.x0)/(samples.length-1);
  for (let x=first; x<last; x++) {
    if (rug.some(mark => mark.y < row+1 && mark.y+mark.height > row && mark.x < x+1 && mark.x+mark.width > x)) continue;
    const start = Math.floor((x-blue.x0)/sampleSpacing);
    const end = Math.ceil((x+1-blue.x0)/sampleSpacing);
    const support = samples.slice(start,end+1);
    // The existing monotone bounded interpolation stays within neighboring
    // sample heights. Only apply the blend if blue fills the entire pixel width.
    if (!support.length || support.some(sample => blue.baselineY-sample*height > row)) continue;
    const previous = result.at(-1);
    if (previous && previous.x+previous.width === x) previous.width++;
    else result.push({x,y:row,width:1,fill:'#8c9aa7'});
  }
  return result;
}
