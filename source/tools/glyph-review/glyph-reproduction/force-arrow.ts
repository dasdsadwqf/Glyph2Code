type Pair = [number,number];

export type ForceArrow = {
  frame: Pair;
  tail: Pair;
  bearing: number;
  shaftLength: number;
  headLength: number;
  shaftRadius: number;
  headRadius: number;
  endAspect: number;
  forceLevel: number;
  saturation: number;
  light: [number,number,number];
};

function clamp(value: number, low = 0, high = 1) {
  return Math.min(high,Math.max(low,Number.isFinite(value) ? value : low));
}

type ForceGeometry = Pick<ForceArrow, 'tail' | 'bearing' | 'shaftLength' | 'headLength' | 'shaftRadius' | 'headRadius' | 'endAspect'>;

function forceDimensions(data: ForceGeometry) {
  return {shaftLength: clamp(data.shaftLength,0,10000), headLength: clamp(data.headLength,0,10000),
    s: clamp(data.shaftRadius,.1,10000), h: clamp(data.headRadius,.1,10000), aspect: clamp(data.endAspect,.01)};
}

export function forceArrowGeometry(data: ForceGeometry) {
  const { tail, bearing } = data;
  const {shaftLength,headLength,s,h,aspect} = forceDimensions(data);
  const sr = s * aspect;
  const hr = h * aspect;
  const angle = bearing*Math.PI/180;
  const length = shaftLength+headLength;
  const tip: Pair = [tail[0]+length*Math.cos(angle),tail[1]+length*Math.sin(angle)];
  const shaft = `M0 ${-s} L${shaftLength} ${-s} A${sr} ${s} 0 0 1 ${shaftLength} ${s} L0 ${s} A${sr} ${s} 0 0 1 0 ${-s}Z`;
  const hBase = `M0 ${-h} A${hr} ${h} 0 0 1 0 ${h} A${hr} ${h} 0 0 1 0 ${-h}Z`;
  if (headLength<=hr) return { shaft,head:hBase,tip };
  const tangent = hr/headLength;
  const tangentX = hr*tangent;
  const tangentY = h*Math.sqrt(1-tangent*tangent);
  const head = `M${tangentX} ${-tangentY} L${headLength} 0 L${tangentX} ${tangentY} A${hr} ${h} 0 1 1 ${tangentX} ${-tangentY}Z`;
  return { shaft,head,tip };
}

export function forceArrowViewport(data: ForceGeometry & { frame: Pair }) {
  const {shaftLength,headLength,s,h,aspect} = forceDimensions(data);
  const angle = data.bearing * Math.PI / 180;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  let left = 0, top = 0, right = data.frame[0], bottom = data.frame[1];
  // The shaft is contained by its two translated end ellipses and their convex
  // hull. The cone sides are bounded by the head base ellipse and the tip.
  for (const [offset,radius] of [[0,s],[shaftLength,s],[shaftLength,h],[shaftLength+headLength,0]]) {
    const x = data.tail[0] + offset * cos;
    const y = data.tail[1] + offset * sin;
    const dx = Math.hypot(radius * aspect * cos, radius * sin);
    const dy = Math.hypot(radius * aspect * sin, radius * cos);
    left = Math.min(left, Math.floor(x - dx - 1));
    top = Math.min(top, Math.floor(y - dy - 1));
    right = Math.max(right, Math.ceil(x + dx + 1));
    bottom = Math.max(bottom, Math.ceil(y + dy + 1));
  }
  return [left,top,right-left,bottom-top];
}

export function forceArrowPaint(data: Pick<ForceArrow,'forceLevel'|'saturation'|'light'>) {
  const hue = (126-130*clamp(data.forceLevel)+360)%360;
  function color(value: number, saturation = data.saturation) {
    const sat = clamp(saturation);
    const brightness = clamp(value);
    const channel = (n: number) => {
      const wave = (n+hue/60)%6;
      return Math.round(255*brightness*(1-sat*Math.max(0,Math.min(wave,4-wave,1))));
    };
    return `rgb(${channel(5)},${channel(3)},${channel(1)})`;
  }
  const [dark,main,bright] = data.light;
  return {
    shaft: [color(main*.90),color(bright*.96),color(main),color(dark*.91)],
    head: [color(main),color(bright),color(main*.98),color(dark*.88)],
    tip: color(bright+.05,data.saturation*.9),
  };
}
