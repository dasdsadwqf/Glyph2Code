type Point = [number, number];
export interface PeakVizorData {
  frame: Point;
  origin: Point;
  duration: number;
  clicks: number;
  anomaly: number;
  onset: number;
  release: number;
  grades: number[];
  gaps: Point;
  knob: Point;
}

export const peakPalette = ['#db453d','#f6986a','#fae195','#dbe697','#9ccf70','#2da464'];

const unit = (v: number) => Math.max(0,Math.min(1,v));

export function peakGeometry(data: PeakVizorData) {
  const [x,y] = data.origin;
  const right = x+data.duration;
  const bottom = y+data.clicks;
  const shares = data.grades.map(value => Math.max(0,value));
  const sum = shares.reduce((total,value) => total+value,0);
  let offset = x;
  const bars = shares.map((value,index) => {
    const width = sum ? value/sum*data.duration : 0;
    const band = { x: offset, width, color: peakPalette[index] };
    offset += width;
    return band;
  });
  return { x,y,right,bottom,bars,
    anomalyY: bottom-unit(data.anomaly)*data.clicks,
    onsetX: x+unit(data.onset)*data.duration,
    releaseY: y+unit(data.release)*data.clicks,
    releaseX: right+data.gaps[0], onsetY: bottom+data.gaps[1],
  };
}
