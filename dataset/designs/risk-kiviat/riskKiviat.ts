import { jointPoint } from '../_shared/mcdaRotation.ts';

export const riskAxes = ['Chem', 'L_Ther', 'Eth', 'Site', 'Tcat', 'Gend', 'Nod', 'ecog'];
export const riskAxesChinese = ['Chemotherapy', 'Local treatment', 'Ethnicity', 'Tumor location', 'T stage', 'Gender', 'Lymph node status', 'ECOG'];

export interface RiskKiviatData {
  frame: [number, number];
  center: [number, number];
  radius: number;
  values: number[];
  probability: number;
  colorStops: string[];
  tint: [number, number, number];
  labelSize: number;
}

const unit = (value: number) => Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;

export function riskKiviatPoints(data: RiskKiviatData) {
  return riskAxes.map((_, i) => jointPoint(i * 45, data.radius * unit(data.values[i]), data.center));
}

export function riskKiviatColor(data: RiskKiviatData) {
  const position = unit(data.probability) * (data.colorStops.length - 1);
  const low = Math.floor(position);
  const high = Math.min(data.colorStops.length - 1, low + 1);
  const color = (stop: number, channel: number) =>
    parseInt(data.colorStops[stop].slice(1 + 2 * channel, 3 + 2 * channel), 16);
  const blend = position - low;
  const channels = data.tint.map((tint, i) => Math.round(Math.max(0, Math.min(255,
    tint * (color(low, i) * (1 - blend) + color(high, i) * blend)))));
  return `rgb(${channels.join(' ')})`;
}

export function riskKiviatAxes(data: RiskKiviatData) {
  return riskAxes.map((label, index) => {
    const angle = index * 45;
    const [endX, endY] = jointPoint(angle, data.radius * 1.03, data.center);
    const perpendicular = (angle + 90) * Math.PI / 180;
    const offset = data.radius * .052;
    const tick = (level: number) => {
      const [x, y] = jointPoint(angle, level / 52 * data.radius * 1.03, data.center);
      const dx = Math.sin(perpendicular) * offset;
      const dy = -Math.cos(perpendicular) * offset;
      return `M${x - dx},${y - dy}L${x + dx},${y + dy}`;
    };
    return {
      label,
      end: [endX, endY],
      ticks: Array.from({ length: 52 }, (_, i) => tick(i + 1)).join(' '),
      labelPoint: jointPoint(angle, data.radius * (index === 0 ? .98 : .83), data.center),
    };
  });
}
