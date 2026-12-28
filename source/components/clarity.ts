export interface ClarityValues {
  earlyRadius: number;
  lateRadius: number;
  flatten: number;
  shear: number;
  thresholdDb: number;
  earlyColor: string;
  lateColor: string;
  sourceAbove: boolean;
}

export function clarityDb(early: number, late: number) {
  const positiveEarly = Math.max(0,Number(early)||0);
  const positiveLate = Math.max(0,Number(late)||0);
  if (positiveEarly===0 && positiveLate===0) return null;
  return 10*Math.log10(positiveEarly/positiveLate);
}

export function clarityAbove(early: number, late: number, thresholdDb: number, observed?: boolean) {
  const score = clarityDb(early,late);
  return observed ?? (score!==null && score>thresholdDb);
}

export function semicirclePath(radius: number, top: boolean) {
  if (!(radius>0 && Number.isFinite(radius))) return '';
  return `M-${radius} 0A${radius} ${radius} 0 0 ${top ? 1 : 0} ${radius} 0Z`;
}
