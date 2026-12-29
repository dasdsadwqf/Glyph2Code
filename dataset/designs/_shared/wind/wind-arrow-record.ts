import { projectFieldArrow } from '../field-arrow.ts';

type Pair = readonly [number, number];

export type WindArrowRecordData = { frame: Pair } & (
  { inputKind: 'display-proxy'; record: null; display: {
    state: 'effectively-zero'; center: Pair; radii: Pair; bearing: null; magnitudePx: 0;
  } } |
  { inputKind: 'record'; record: { east: number | null; north: number | null } | null; layout: {
    center: Pair; radii: Pair; pixelsPerUnit: number; effectivelyZeroBelow: number;
  } }
);

function finitePair(value: unknown): value is Pair {
  return Array.isArray(value) && value.length === 2 && value.every(Number.isFinite);
}

function positivePair(value: unknown): value is Pair {
  return finitePair(value) && value.every(x => x > 0);
}

export function windArrowGeometry(data: WindArrowRecordData) {
  if (!positivePair(data?.frame)) throw new RangeError('Wind vector frame dimensions must be finite and positive');
  const { frame } = data;
  const style = data.inputKind === 'display-proxy' ? data.display : data.layout;
  if (style == null || !finitePair(style.center) || !positivePair(style.radii)) {
    throw new RangeError('Wind vector dot needs finite coordinates and a positive radius');
  }
  const { center, radii } = style;
  if (data.inputKind === 'display-proxy') {
    if (data.record !== null || data.display.state !== 'effectively-zero' || data.display.bearing !== null || data.display.magnitudePx !== 0) {
      throw new RangeError('Published zero requires an empty actual record, unknown direction and zero display length');
    }
    return { frame, center, radii, state: 'effectively-zero', bearing: null, magnitudePx: 0,
      originalMagnitude: null, arrow: null } as const;
  }
  if (data.inputKind !== 'record') throw new RangeError('Invalid wind vector input mode');
  const { pixelsPerUnit, effectivelyZeroBelow } = data.layout;
  if (!Number.isFinite(pixelsPerUnit) || pixelsPerUnit <= 0 || !Number.isFinite(effectivelyZeroBelow) || effectivelyZeroBelow < 0) {
    throw new RangeError('Specify a positive display scale and a nonnegative effective zero threshold');
  }
  const { east, north } = data.record ?? { east: null, north: null };
  if ([east,north].some(value => value !== null && !Number.isFinite(value))) {
    throw new RangeError('Wind vector components must be finite or null');
  }
  if (east === null || north === null) {
    return { frame, center, radii, state: 'unknown', bearing: null, magnitudePx: null,
      originalMagnitude: null, arrow: null } as const;
  }
  const originalMagnitude = Math.hypot(east, north);
  const scaledMagnitude = originalMagnitude * pixelsPerUnit;
  if (!Number.isFinite(scaledMagnitude)) throw new RangeError('Scaled length must be finite');
  if (originalMagnitude <= effectivelyZeroBelow) {
    return { frame, center, radii, state: 'effectively-zero', bearing: null, magnitudePx: 0,
      originalMagnitude, arrow: null } as const;
  }
  const bearing = (Math.atan2(east, north) * 180/Math.PI + 360)%360;
  return { frame, center, radii, state: 'arrow', bearing, magnitudePx: scaledMagnitude,
    originalMagnitude, arrow: projectFieldArrow(bearing, scaledMagnitude, false) } as const;
}
