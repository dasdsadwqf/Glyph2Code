export type TensorlineEllipse = {
  major: number;
  minor: number;
  bearing: number;
  axisRatio: number;
  axisOffset: number;
  axisCenter: [number, number];
  strokeWidth: number;
  frame: [number, number, number, number];
};

export function axisEndpoints(bearing: number, offset: number, radius: number, center: readonly [number, number]) {
  const rotation = bearing * Math.PI / 180;
  const angle = (bearing + offset) * Math.PI / 180;
  const x = center[0] * Math.cos(rotation) - center[1] * Math.sin(rotation);
  const y = center[0] * Math.sin(rotation) + center[1] * Math.cos(rotation);
  return [-1, 1].map(sign => [x + sign * radius * Math.cos(angle), y + sign * radius * Math.sin(angle)]);
}
