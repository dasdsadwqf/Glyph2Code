export type StressPoint = [x: number, y: number, channel: number, scale: number];

export interface StressScatterData {
  frame: [number, number];
  center: [number, number];
  edge: [number, number];
  radii: [number, number];
  rotation: number;
  guides: number[];
  bearings: [number, number];
  marker: number;
  shape: 'dot' | 'ring';
  palette: string[];
  gradient: [string, string];
  points: StressPoint[];
  mirror: boolean;
}

export function projectStressPoint(data: StressScatterData, x: number, y: number) {
  const angle = data.rotation * Math.PI / 180;
  const [a, b] = [x * data.radii[0], y * data.radii[1]];
  const r = Math.hypot(x, y);
  return [
    data.center[0] + r * (data.edge[0] - data.center[0]) + a * Math.cos(angle) - b * Math.sin(angle),
    data.center[1] + r * (data.edge[1] - data.center[1]) + a * Math.sin(angle) + b * Math.cos(angle),
  ];
}

export function stressRings(data: StressScatterData) {
  return data.guides.map(radius => Array.from({ length: 96 }, (_, i) => {
    const angle = i * Math.PI / 48;
    return projectStressPoint(data, radius * Math.cos(angle), radius * Math.sin(angle)).join(',');
  }).join(' '));
}

export function stressAxis(data: StressScatterData, bearing: number) {
  const rotation = data.rotation * Math.PI / 180;
  const angle = bearing * Math.PI / 180;
  const [rx, ry] = data.radii.map(radius => Math.max(radius, 1));
  const [offsetX, offsetY] = [data.center[0] - data.edge[0], data.center[1] - data.edge[1]];
  const ellipseX = (offsetX * Math.cos(rotation) + offsetY * Math.sin(rotation)) / rx;
  const ellipseY = (offsetY * Math.cos(rotation) - offsetX * Math.sin(rotation)) / ry;
  const directionX = Math.cos(angle - rotation) / rx;
  const directionY = Math.sin(angle - rotation) / ry;
  const a = directionX ** 2 + directionY ** 2;
  const b = ellipseX * directionX + ellipseY * directionY;
  const c = ellipseX ** 2 + ellipseY ** 2 - 1;
  const root = Math.sqrt(Math.max(0, b ** 2 - a * c));
  const endpoint = (direction: number) => {
    const t = (-b + direction * root) / a;
    return [data.center[0] + t * Math.cos(angle), data.center[1] + t * Math.sin(angle)];
  };
  return [endpoint(-1), data.center, endpoint(1)].map(point => point.join(',')).join(' ');
}

export function stressMarkers(data: StressScatterData) {
  return data.points.flatMap(([x, y, channel, scale]) => {
    const marker = { position: projectStressPoint(data, x, y), color: data.palette[channel], radius: data.marker * scale };
    return data.mirror ? [marker, { ...marker, position: projectStressPoint(data, -x, -y) }] : [marker];
  });
}
