import { projectFieldArrow } from '../_shared/field-arrow.ts';

export interface SeedArrow {
  origin: [number, number];
  bearing: number;
  length: number;
  headFraction: number;
  shaftRatio: number;
  headRatio: number;
  tilt: number;
  lightSide: -1 | 1;
  clipped: boolean;
}

export interface StreamSeedData {
  panel: 'left' | 'right' | 'tornado';
  occluded: boolean;
  reference: [number, number, number, number];
  arrows: SeedArrow[];
}

export function projectedSeedArrow(data: SeedArrow) {
  const axis = projectFieldArrow(data.bearing, data.length, true);
  const tip = axis.tip - axis.tail;
  const base = tip * (1 - data.headFraction);
  const shaftRadius = tip * data.shaftRatio;
  const headRadius = tip * data.headRatio;
  const depth = Math.abs(data.tilt);
  return { angle: axis.angle, tip, base, shaftRadius, headRadius,
    shaftDepth: depth * shaftRadius, headDepth: depth * headRadius };
}
