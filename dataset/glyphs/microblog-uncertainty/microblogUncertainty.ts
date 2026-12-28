import { jointArc, jointPoint } from '../_shared/mcdaRotation.ts';

interface UncertaintyHinge {
  value: number;
  length: number;
  halfWidth: number;
  lean: number;
  width: number;
}

export interface MicroblogUncertaintyData {
  frame: [number, number];
  center: [number, number];
  rank: number;
  rankScale: number;
  color: string;
  previousRank?: number;
  previousWidth?: number;
  previousDashes?: number[];
  previousOffset?: number;
  uncertainty?: {
    radius: number;
    extremes: [number, number];
    width: number;
    dotWidth: number;
    dotPeriod: number;
    dotOffset: number;
    hinges: UncertaintyHinge[];
  };
}

const unit = (n: number) => Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0;
const positive = (n: number) => Number.isFinite(n) ? Math.max(0, n) : 0;

export function microblogGeometry(data: MicroblogUncertaintyData) {
  const model = data.uncertainty;
  const arc = (interval: [number, number]) => model
    ? jointArc(data.center, model.radius, interval.map(value => -90 + 180 * unit(value)) as [number, number])
    : '';
  const extremes = model?.extremes.map(unit).sort((a, b) => a - b) as [number, number] | undefined;
  const markers = model?.hinges.map(hinge => {
    const angle = -90 + 180 * unit(hinge.value);
    const [x, y] = jointPoint(angle, model.radius, data.center);
    const direction = angle * Math.PI / 180;
    const radial = [Math.sin(direction), -Math.cos(direction)];
    const tangent = [Math.cos(direction), Math.sin(direction)];
    const point = (side: number): [number, number] => [
      x + radial[0] * hinge.length + tangent[0] * (hinge.lean + side * hinge.halfWidth),
      y + radial[1] * hinge.length + tangent[1] * (hinge.lean + side * hinge.halfWidth),
    ];
    const vertices: [number, number][] = [[x, y], point(-1), point(1)];
    return { points: vertices.map(vertex => vertex.join(',')).join(' '), vertices, width: hinge.width };
  }) ?? [];
  return {
    radius: data.rankScale * Math.sqrt(positive(data.rank)),
    previousRadius: data.previousRank === undefined ? undefined : data.rankScale * Math.sqrt(positive(data.previousRank)),
    baseline: arc([0, 1]),
    solid: extremes ? arc(extremes) : '',
    markers,
  };
}
