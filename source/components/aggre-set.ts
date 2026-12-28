export interface AggreSetData {
  mode: 'absolute' | 'relative';
  areaRatio: number;
  selectedRatio: number;
  strength: number | null;
  relation: 'none' | 'upper' | 'right' | 'identical';
  figure: number;
}

const unit = (value: number | null) => typeof value === 'number' && Number.isFinite(value)
  ? Math.min(1, Math.max(0, value)) : 0;

export function projectPairIntersection(mode: AggreSetData['mode'], areaRatio: number,
  selectedRatio: number, strength: number | null) {
  const radius = 40*(mode === 'absolute' ? Math.sqrt(unit(areaRatio)) : 1);
  const preview = unit(selectedRatio);
  const stop = unit(strength);
  const ramp = [230-71*stop,230-73*stop,248-23*stop].map((value) => Math.round(value));
  const fill = mode === 'absolute' ? '#b0bfcb' : `rgb(${ramp.join(', ')})`;
  return { radius, preview, fill, endAngle: -90 + 360*preview };
}
