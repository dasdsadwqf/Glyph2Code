import type { EnsembleDiagonalAppearance } from './ensemble-diagonal-display';

export interface EnsembleCorrelationData {
  frame: [number, number];
  center: [number, number];
  radius: number;
  diskRadius: number;
  ringWidth: number;
  rankWidth: number;
  startAngle: number;
  endAngle: number;
  barScale: number;
  left: number[];
  right: number[];
  matches: [number,number][];
  correlation: number;
  label?: string;
  weightTone?: number;
  diskTone?: [number, number, number];
  colorCalibration?: [number, number, number];
  publicationAppearance?: EnsembleDiagonalAppearance;
}

export interface EnsemblePublicationAppearance {
  labelOffset: [number, number];
  labelFontSize: number;
  labelScaleX: number;
  labelStrokeWidth: number;
  labelFontFamily?: 'Segoe UI';
  matchStrokeWidth: number;
  matchOpacity: number;
}

export function ensemblePublicationAppearance(value: unknown): EnsemblePublicationAppearance | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const form = value as Partial<EnsemblePublicationAppearance>;
  const { labelOffset, labelFontSize, labelScaleX, labelStrokeWidth, labelFontFamily, matchStrokeWidth, matchOpacity } = form;
  if (!Array.isArray(labelOffset) || labelOffset.length !== 2 || !labelOffset.every(Number.isFinite)) return undefined;
  if (typeof labelFontSize !== 'number' || !Number.isFinite(labelFontSize) || labelFontSize <= 0 ||
      typeof labelScaleX !== 'number' || !Number.isFinite(labelScaleX) || labelScaleX <= 0 ||
      typeof labelStrokeWidth !== 'number' || !Number.isFinite(labelStrokeWidth) || labelStrokeWidth < 0 ||
      (labelFontFamily !== undefined && labelFontFamily !== 'Segoe UI') ||
      typeof matchStrokeWidth !== 'number' || !Number.isFinite(matchStrokeWidth) || matchStrokeWidth <= 0 ||
      typeof matchOpacity !== 'number' || !Number.isFinite(matchOpacity) || matchOpacity < 0 || matchOpacity > 1) {
    return undefined;
  }
  return form as EnsemblePublicationAppearance;
}

export function correlationColor(value: number, calibration: readonly number[] = []) {
  const t = (Math.max(-1, Math.min(1, value)) + 1) / 2;
  return `rgb(${[252,210,128].map((channel, i) => Math.max(0, Math.min(255,
    Math.round(255+(channel-255)*t+(calibration[i] ?? 0))))).join(' ')})`;
}

export function ensembleRanks(cx: number, radius: number, scale: number, left: number[], right: number[],
                              start = -63, end = 75) {
  function half(values: number[], sign: number) {
    return values.map((value, i) => {
      const angle = (start+(end-start)*i/Math.max(1,values.length-1))*Math.PI/180;
      const length = Math.abs(value)*scale;
      const dx = sign*Math.cos(angle);
      const dy = Math.sin(angle);
      return { index: i, side: sign < 0 ? 'left' : 'right', x: cx+dx*radius, y: dy*radius, tipX: cx+dx*(radius+length),
        tipY: dy*(radius+length), length, fill: value>0 ? '#e7413d' : '#3072b4' };
    });
  }
  return { left: half(left,-1), right: half(right,1) };
}
