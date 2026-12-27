export interface AnalyticRadarData {
  spatialX: number;
  exponent: number;
}

export interface AngularRadarData {
  bearing: number;
  sweepDegrees: number;
  spanDegrees: number;
  profile?: [number, number][];
}

export type RadarSample = [time: number, radius: number, direction: number];
export interface MeasuredRadarData {
  samples: RadarSample[];
  dark: boolean;
  rotation: number;
  gain: number;
  paletteRange?: [number, number];
}

export function radarPalettePhase(time: number, range: readonly [number, number] = [0,1]) {
  return range[0]+time*(range[1]-range[0]);
}

export function projectRadarSample([time,radius,direction]: RadarSample, rotation: number, gain: number) {
  const radians = (direction+rotation)*Math.PI/180;
  return { time, x: gain*radius*Math.cos(radians), y: -gain*radius*Math.sin(radians) };
}

export function flowPosition(time: number, spatialX: number, exponent: number): [number, number] {
  if (time === 0) return [0, 0];
  const angle = spatialX*(Math.PI*2*time)**exponent;
  return [time*Math.cos(angle), -time*Math.sin(angle)];
}

// Equally spaced stops from Figure 2's printed time strip.
const palette = [
  [236,26,59], [242,123,50], [246,152,29], [250,174,23], [238,195,25], [186,200,50],
  [112,189,68], [0,168,79], [0,150,76], [0,118,91], [2,80,130],
];

function timeRgb(time: number) {
  const index = Math.max(0,Math.min(1,Number.isFinite(time) ? time : 0))*(palette.length-1);
  const a = Math.floor(index);
  const b = Math.min(a+1,palette.length-1);
  return palette[a].map((color,i) => Math.round(color+(palette[b][i]-color)*(index-a)));
}

function paintCurve(context: CanvasRenderingContext2D, side: number,
  position: (time: number) => [number, number]) {
  context.fillStyle = '#fff';
  context.fillRect(0,0,side,side);
  context.lineWidth = side/142;
  context.lineCap = 'round';
  const mid = side/2;
  const extent = side*.46;
  const bands = 96;
  const steps = 64;
  for (let band = 0; band < bands; band++) {
    context.beginPath();
    context.strokeStyle = `rgb(${timeRgb((band+.5)/bands).join(',')})`;
    for (let j = 0; j <= steps; j++) {
      const [x,y] = position((band+j/steps)/bands);
      if (j === 0) context.moveTo(mid+x*extent, mid+y*extent);
      else context.lineTo(mid+x*extent, mid+y*extent);
    }
    context.stroke();
  }
}

export function paintAnalyticRadar(context: CanvasRenderingContext2D, values: AnalyticRadarData, side: number) {
  const spatialX = Math.max(.1,Math.min(1,Number(values.spatialX)||.1));
  const exponent = Math.max(1,Math.min(3,Number(values.exponent)||1));
  paintCurve(context, side, time => flowPosition(time,spatialX,exponent));
}

export function paintMeasuredRadar(context: CanvasRenderingContext2D, values: MeasuredRadarData, side: number) {
  context.fillStyle = values.dark ? '#050505' : '#fff';
  context.fillRect(0,0,side,side);
  context.lineWidth = side/127;
  context.lineCap = 'round';
  const mid = side/2;
  const extent = side*.44;
  const rotation = Number(values.rotation)||0;
  const gain = Math.min(1.12,Math.max(0,Number(values.gain)||0));
  const samples = values.samples.map(sample => projectRadarSample(sample,rotation,gain));
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i-1];
    const b = samples[i];
    context.beginPath();
    context.strokeStyle = `rgb(${timeRgb(radarPalettePhase((a.time+b.time)/2,values.paletteRange)).join(',')})`;
    context.moveTo(mid+a.x*extent,mid+a.y*extent);
    context.lineTo(mid+b.x*extent,mid+b.y*extent);
    context.stroke();
  }
}

function angleInterval(values: AngularRadarData, time: number): [number,number] {
  const bearing = values.bearing+time*values.sweepDegrees;
  const profile = values.profile;
  if (!profile?.length) return [bearing,values.spanDegrees];
  const index = Math.min(1,Math.max(0,time))*(profile.length-1);
  const i = Math.floor(index);
  const [shift,width] = profile[i];
  const [nextShift,nextWidth] = profile[Math.min(i+1,profile.length-1)];
  return [bearing+shift+(nextShift-shift)*(index-i),values.spanDegrees*(width+(nextWidth-width)*(index-i))];
}

export function angularMargin(values: AngularRadarData, time: number, angle: number) {
  const [bearing,span] = angleInterval(values,time);
  const delta = angle-bearing;
  return span >= 360 ? Infinity : span/2-Math.abs(((delta+180)%360+360)%360-180);
}

export function paintAngularRadar(context: CanvasRenderingContext2D, input: AngularRadarData, side: number) {
  const sweepDegrees = Number(input.sweepDegrees)||0;
  const bearing = Number(input.bearing)||0;
  const spanDegrees = Math.max(0,Math.min(360,Number(input.spanDegrees)||0));
  const data = { sweepDegrees, bearing, spanDegrees, profile: input.profile };
  if (spanDegrees === 0) {
    paintCurve(context, side, time => {
      const angle = angleInterval(data,time)[0]*Math.PI/180;
      return [time*Math.cos(angle),-time*Math.sin(angle)];
    });
    return;
  }
  const image = context.createImageData(side,side);
  const unitRadius = side*.46;
  const center = (side-1)/2;
  const sweepRadians = sweepDegrees*Math.PI/180;
  const ramp = Array.from({ length: 256 }, (_, i) => timeRgb(i/255));
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const dx = x-center;
      const dy = center-y;
      const distance = Math.hypot(dx,dy);
      const time = distance/unitRadius;
      const index = (y*side+x)*4;
      const angle = Math.atan2(dy,dx)*180/Math.PI;
      const gradient = Math.hypot(1/Math.max(distance,.25),sweepRadians/unitRadius);
      const edge = angularMargin(data,time,angle)*Math.PI/180/gradient;
      const coverage = Math.max(0,Math.min(1,.5+Math.min(edge,unitRadius-distance)));
      const color = ramp[Math.min(255, Math.round(time*255))];
      for (let c = 0; c < 3; c++) image.data[index+c] = 255+(color[c]-255)*coverage;
      image.data[index+3] = 255;
    }
  }
  context.putImageData(image,0,0);
}
