import scale from './orderability-scale.json' with { type: 'json' };

export const orderabilityChannels = ['value', 'size', 'hue', 'texture', 'orientation', 'shape'] as const;
export type OrderabilityChannel = typeof orderabilityChannels[number];
export const orderabilityRadius = 5.68817;

export function orderabilityEncoding(value: number) {
  const last = scale[scale.length-1];
  const v = Number.isFinite(value) ? value : scale[0].value;
  const index = scale.findIndex(row => row.value >= v);
  const upper = index < 0 ? last : scale[index];
  const lower = index <= 0 || upper.value === v ? upper : scale[index-1];
  const ratio = lower === upper ? 0 : (v-lower.value)/(upper.value-lower.value);
  const mix = (a: number,b: number) => a+(b-a)*ratio;
  return {
    gray: Math.round(mix(lower.gray, upper.gray)),
    radius: mix(lower.radius, upper.radius),
    rgb: lower.rgb.map((value, channel) => Math.round(mix(value, upper.rgb[channel]))),
    lines: Math.round(mix(lower.lines, upper.lines)),
    angle: mix(lower.angle, upper.angle),
    spikes: Math.round(mix(lower.spikes, upper.spikes)),
  };
}

function point(x: number,y: number) {
  return `${x.toFixed(4)},${y.toFixed(4)}`;
}

export function starPoints(spikes: number) {
  return Array.from({ length: spikes*2 }, (_, i) => {
    const angle = i*Math.PI/spikes-Math.PI/2;
    const radius = orderabilityRadius*(i%2 ? .4 : 1);
    return point(Math.cos(angle)*radius, Math.sin(angle)*radius);
  }).join(' ');
}

export function texturePath(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const offset = orderabilityRadius*(2*(i+1)/(count+1)-1);
    const half = Math.sqrt(orderabilityRadius**2-offset**2);
    const near = (offset-half)*Math.SQRT1_2;
    const far = (offset+half)*Math.SQRT1_2;
    return `M${point(near, far)}L${point(far, near)}`;
  }).join('');
}
