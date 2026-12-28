import { projectFieldArrow } from '../_shared/field-arrow.ts';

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
  if (!positivePair(data?.frame)) throw new RangeError('风向量画框尺寸必须为有限正数');
  const { frame } = data;
  const style = data.inputKind === 'display-proxy' ? data.display : data.layout;
  if (style == null || !finitePair(style.center) || !positivePair(style.radii)) {
    throw new RangeError('风向量点记号需要有限的坐标和正半径');
  }
  const { center, radii } = style;
  if (data.inputKind === 'display-proxy') {
    if (data.record !== null || data.display.state !== 'effectively-zero' || data.display.bearing !== null || data.display.magnitudePx !== 0) {
      throw new RangeError('刊载零点需要空的实际记录、未知方向和零显示长度');
    }
    return { frame, center, radii, state: 'effectively-zero', bearing: null, magnitudePx: 0,
      originalMagnitude: null, arrow: null } as const;
  }
  if (data.inputKind !== 'record') throw new RangeError('无效的风向量输入模式');
  const { pixelsPerUnit, effectivelyZeroBelow } = data.layout;
  if (!Number.isFinite(pixelsPerUnit) || pixelsPerUnit <= 0 || !Number.isFinite(effectivelyZeroBelow) || effectivelyZeroBelow < 0) {
    throw new RangeError('需要正的显示比例和非负的有效零阈值');
  }
  const { east, north } = data.record ?? { east: null, north: null };
  if ([east,north].some(value => value !== null && !Number.isFinite(value))) {
    throw new RangeError('风向量分量必须为有限值或 null');
  }
  if (east === null || north === null) {
    return { frame, center, radii, state: 'unknown', bearing: null, magnitudePx: null,
      originalMagnitude: null, arrow: null } as const;
  }
  const originalMagnitude = Math.hypot(east, north);
  const scaledMagnitude = originalMagnitude * pixelsPerUnit;
  if (!Number.isFinite(scaledMagnitude)) throw new RangeError('按显示比例换算的长度必须有限');
  if (originalMagnitude <= effectivelyZeroBelow) {
    return { frame, center, radii, state: 'effectively-zero', bearing: null, magnitudePx: 0,
      originalMagnitude, arrow: null } as const;
  }
  const bearing = (Math.atan2(east, north) * 180/Math.PI + 360)%360;
  return { frame, center, radii, state: 'arrow', bearing, magnitudePx: scaledMagnitude,
    originalMagnitude, arrow: projectFieldArrow(bearing, scaledMagnitude, false) } as const;
}
