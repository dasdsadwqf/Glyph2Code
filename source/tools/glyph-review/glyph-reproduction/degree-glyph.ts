import palette from './degree-palette.json' with { type: 'json' };

export const fieldsOfStudy = palette;
export type FieldOfStudy = keyof typeof palette;

export interface DegreeMark {
  frame: [number, number];
  center: [number, number];
  width: number;
  field: FieldOfStudy;
  level: 'Bachelors' | 'Masters' | 'Doctorate';
  participant: string;
  inProgress: boolean;
}

export function degreeMark(field: FieldOfStudy) {
  const { shape, color } = fieldsOfStudy[field];
  return { shape, color };
}

export function degreePolygon(shape: string) {
  if (shape === 'diamond') return '0,-.5 .5,0 0,.5 -.5,0';
  if (shape === 'triangle') return '0,-.433 .5,.433 -.5,.433';
  const points = Array.from({ length: 10 }, (_, index) => {
    const angle = index * Math.PI / 5;
    const radius = index % 2 ? .276 : .526;
    return [Math.sin(angle) * radius, -Math.cos(angle) * radius + .050];
  });
  return points.map(point => point.join(',')).join(' ');
}
