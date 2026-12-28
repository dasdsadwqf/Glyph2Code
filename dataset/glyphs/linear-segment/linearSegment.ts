import { radialLayerSectors } from '../_shared/glyphCreatorRadial.ts';
import { signalArc } from '../_shared/mcda.ts';

export interface LinearSegmentData {
  frame: [number, number];
  center: [number, number];
  referenceRadius: number;
  coverage: number;
  seedScale: number;
  seeds: number;
  seedClass: number;
  holeRatio: number;
  gap: number;
  accuracy: number;
  accuracyGap: number;
  accuracyWidth: number;
  startDot: number;
  borderWidth: number;
  border: string;
  classes: { weight: number; color: string }[];
}

const positive = (value: number) => Number.isFinite(value) ? Math.max(0, value) : 0;
const unit = (value: number) => Math.min(1, positive(value));

export function segmentGeometry(data: LinearSegmentData) {
  const outerRadius = positive(data.referenceRadius) * positive(data.coverage);
  const seedRadius = positive(data.seedScale) * Math.sqrt(positive(data.seeds));
  const accuracyRadius = outerRadius + positive(data.accuracyGap);
  const accuracySpan = unit(data.accuracy) * 360;
  const sectors = radialLayerSectors(data.center, {
    base: outerRadius * unit(data.holeRatio), scale: outerRadius * (1 - unit(data.holeRatio)),
    start: -90, span: 360, gap: data.gap,
    cells: data.classes.map(value => ({ ...value, value: 1 })),
  });
  const [cx, cy] = data.center;
  const margin = Math.max(seedRadius + positive(data.borderWidth) / 2,
    outerRadius + positive(data.borderWidth) / 2,
    accuracyRadius + positive(data.accuracyWidth) / 2);
  const dot = positive(data.startDot);
  const left = Math.min(0, cx - margin, cx - dot);
  const top = Math.min(0, cy - margin, cy - accuracyRadius - dot);
  const right = Math.max(data.frame[0], cx + margin, cx + dot);
  const bottom = Math.max(data.frame[1], cy + margin);
  return {
    outerRadius, seedRadius, accuracyRadius, accuracySpan, sectors,
    seedColor: data.classes[data.seedClass]?.color || '#aaa',
    accuracyPath: signalArc(accuracyRadius, accuracySpan),
    frame: [left, top, right - left, bottom - top],
  };
}
