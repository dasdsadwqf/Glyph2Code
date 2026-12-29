type Pair = readonly [number,number];
type Rectangle = readonly [number,number,number,number];

export interface FootballTimelineSampling {
  kernel?: 'bilinear' | 'nearest';
  firstSampleNative: Pair;
  nativeSampleStep: Pair;
  analyticMarks: {
    axis: Rectangle;
    ticks: readonly Rectangle[];
    playingBarBandY: Pair;
    nativeTimeEndpoints: Pair;
  };
}

interface TimelineStyle {
  intervals: readonly Pair[];
  tickFractions: readonly number[];
  color: string;
  opacity: number;
  intervalOpacity: number;
}

const pair = (value: unknown): value is Pair =>
  Array.isArray(value) && value.length===2 && value.every(Number.isFinite);
const box = (value: unknown): value is Rectangle =>
  Array.isArray(value) && value.length===4 && value.every(Number.isFinite) &&
  value[2]>value[0] && value[3]>value[1];
const unit = (value: number) => Number.isFinite(value) && value>=0 && value<=1;
const range = (v: Pair) => v[1]>v[0];

function coverage(rect: Rectangle,x: number,y: number) {
  const [l,t,r,b]=rect;
  return Math.max(0,Math.min(x+1,r)-Math.max(x,l))*Math.max(0,Math.min(y+1,b)-Math.max(y,t));
}

export function sampledFootballTimelinePaths(frame: Pair, sampling: FootballTimelineSampling, style: TimelineStyle) {
  const marks=sampling?.analyticMarks;
  if (!pair(frame) || frame.some(v=>!Number.isInteger(v)||v<=0||v>4096) || frame[0]*frame[1]>1_048_576 ||
      !pair(sampling?.firstSampleNative) || !pair(sampling.nativeSampleStep) ||
      (sampling.kernel!==undefined && sampling.kernel!=='bilinear' && sampling.kernel!=='nearest') ||
      sampling.nativeSampleStep.some(v=>v<=0||v>8) || sampling.firstSampleNative.some(v=>Math.abs(v)>1e6) ||
      !marks || !box(marks.axis) || !Array.isArray(marks.ticks) || !marks.ticks.length ||
      !marks.ticks.every(box) || !pair(marks.playingBarBandY) || !range(marks.playingBarBandY) ||
      !pair(marks.nativeTimeEndpoints) || !range(marks.nativeTimeEndpoints) ||
      !/^#[\da-f]{6}$/i.test(style.color) || !unit(style.opacity) || !unit(style.intervalOpacity) ||
      style.tickFractions.length>64 || !style.tickFractions.every(unit) ||
      !style.intervals.every(v=>pair(v)&&v.every(unit)&&range(v))) {
    throw new Error('Invalid source timeline sample position, mark or normalized interval');
  }
  const [timeStart,timeEnd]=marks.nativeTimeEndpoints;
  const [top,bottom]=marks.playingBarBandY;
  const t = (fraction: number) => timeStart+(timeEnd-timeStart)*fraction;
  const ticks=style.tickFractions.map((fraction,i):Rectangle=>{
    const [left,y0,right,y1]=marks.ticks[i]??marks.ticks[marks.ticks.length-1];
    const x=Math.floor(t(fraction));
    return [x,y0,x+right-left,y1];
  });
  const bars=style.intervals.map(([start,end]):Rectangle=>[
    Math.round(t(start)),top,Math.round(t(end)),bottom,
  ]);
  const marksWithOpacity=[
    ...bars.map(rect=>({rect,opacity:style.intervalOpacity})),
    ...[marks.axis,...ticks].map(rect=>({rect,opacity:1})),
  ];
  const [width,height]=frame;
  const [sx,sy]=sampling.nativeSampleStep;
  const [originX,originY]=sampling.firstSampleNative;
  const x0=Math.floor(originX)-1,y0=Math.floor(originY)-1;
  const columns=Math.ceil(originX+(width-1)*sx)+2-x0;
  const rows=Math.ceil(originY+(height-1)*sy)+2-y0;
  if (columns*rows>1_048_576) throw new Error('Source timeline sampling range too large');
  const native=new Uint8Array(columns*rows*3);
  const paint=[1,3,5].map(i=>Number.parseInt(style.color.slice(i,i+2),16));
  for(let y=0;y<rows;y++) {
    for(let x=0;x<columns;x++) {
      const alpha=marksWithOpacity.reduce((a,{rect,opacity})=>
        a+coverage(rect,x+x0,y+y0)*opacity*(1-a),0)*style.opacity;
      const index=(y*columns+x)*3;
      for(let channel=0;channel<3;channel++) {
        native[index+channel]=Math.round(255+(paint[channel]-255)*alpha);
      }
    }
  }
  const white='rgb(255, 255, 255)';
  const nearest=sampling.kernel==='nearest';
  const paths=new Map<string,string>();
  function flush(fill: string,start: number,end: number,y: number) {
    if (fill===white||start===end) return;
    const span=end-start;
    paths.set(fill,(paths.get(fill)??'')+`M${start} ${y}h${span}v1h-${span}z`);
  }
  for(let y=0;y<height;y++) {
    const my=originY+y*sy-y0;
    const row=Math.floor(my),v=my-row;
    let previous=white,start=0;
    for(let x=0;x<width;x++) {
      const mx=originX+x*sx-x0;
      const col=Math.floor(mx),u=mx-col;
      const index=(row*columns+col)*3, below=index+columns*3;
      const nearestCell=(Math.round(my)*columns+Math.round(mx))*3;
      const rgb=[0,1,2].map(c=>nearest ? native[nearestCell+c] : Math.round(
          (native[index+c]*(1-u)+native[index+c+3]*u)*(1-v)
          +(native[below+c]*(1-u)+native[below+c+3]*u)*v,
        ));
      const fill=`rgb(${rgb.join(', ')})`;
      if (fill!==previous) {
        flush(previous,start,x,y);
        previous=fill;
        start=x;
      }
    }
    flush(previous,start,width,y);
  }
  return Array.from(paths,([fill,path])=>({fill,path}));
}
