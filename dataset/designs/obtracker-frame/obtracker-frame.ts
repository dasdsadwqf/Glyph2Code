import { annularPath } from '../_shared/smartadp.ts';

type Point = readonly [number, number];
type Affine = readonly [number, number, number, number, number, number];
type Processes<T> = readonly [T, T];
type Scalar = number | null;

export interface MovementMetrics {
  passingProbability: Scalar;
  shootingExpectation: Scalar;
}

type BaseMark = {role: string; fill?: string; stroke?: string; strokeWidth?: number};
type Sector = BaseMark & {kind: 'sector'; at: Point; radius: number; start: number; end: number};
export type ObTrackerMark = Sector
  | (BaseMark & {kind: 'circle'; at: Point; radius: number})
  | (BaseMark & {kind: 'rect'; at: Point; width: number; height: number; corner?: number})
  | (BaseMark & {kind: 'polygon' | 'polyline'; points: readonly Point[]})
  | (BaseMark & {kind: 'line'; from: Point; to: Point; dash?: Point});

export type ObTrackerInput = {
  inputKind: 'record';
  shootingMaximum: number;
  processes: Processes<MovementMetrics>;
} | {
  inputKind: 'display-proxy';
  sourceKey: string;
  frame: Point;
  nativeToFrame: Affine;
  marks: readonly ObTrackerMark[];
  originalProcesses: null;
};

const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const isColor = (s: string) => /^#[0-9a-f]{6}$/i.test(s);
const color = ['#b9c8fe', '#fed49c'] as const;

export function passingSectorPath(mark: Sector) {
  return annularPath(mark.at[0], mark.at[1], mark.radius, 0, mark.start, mark.end);
}

function validate(value: Scalar, maximum: number, label: string) {
  if (value !== null && (!finite(value) || value < 0 || value > maximum)) {
    throw new Error(`${label} must be finite, nonnegative and in range.`);
  }
}

function recordScene(input: Extract<ObTrackerInput, {inputKind:'record'}>) {
  const {shootingMaximum: max, processes} = input;
  if (!finite(max) || max <= 0 || !Array.isArray(processes) || processes.length !== 2) {
    throw new Error('Provide two runs and a finite positive upper display limit for the expected value.');
  }
  const marks: ObTrackerMark[] = [{kind:'rect',role:'comparison-card',at:[18,78],width:64,height:68,corner:8,
    fill:'#ffffff',stroke:'#cccccc',strokeWidth:2}];
  const scoring: [Scalar, Scalar] = [null, null];
  for (const [i, metrics] of processes.entries()) {
    const {passingProbability:p, shootingExpectation:s} = metrics;
    validate(p, 1, 'Pass probability');
    validate(s, max, 'Expected shot value');
    const fill = color[i]!;
    const at: Point = [50, i === 0 ? 27 : 197];
    if (p !== null) {
      marks.push({kind:'circle',role:'passing-outline',at,radius:18,stroke:fill,strokeWidth:2,fill:p===1?fill:'#ffffff'});
      if (p === 1) marks.push({kind:'circle',role:'passing-probability',at,radius:17.8,fill});
      if (p > 0 && p < 1) marks.push({kind:'sector',role:'passing-probability',at,radius:17.8,start:270-360*p,end:270,fill});
    }
    if (s === null) continue;
    const height = 57 * (s / max), x = 28+25*i, baseline = 140;
    if (height > 0) marks.push({kind:'rect',role:'shooting-expectation',at:[x,baseline-height],width:18,height,
      fill:'#ffffff',stroke:fill,strokeWidth:2});
    if (p === null) continue;
    const value = s*p;
    scoring[i] = value;
    const innerHeight = 57 * (value / max);
    if (innerHeight > 0) marks.push({kind:'rect',role:'scoring-expectation',at:[x+1,baseline-innerHeight],
      width:16,height:innerHeight,fill});
  }
  return {frame:[100,224] as Point, transform:'', marks, scoring};
}

export function obTrackerFrameScene(input: ObTrackerInput) {
  if (input.inputKind === 'record') return recordScene(input);
  if (input.frame.length !== 2 || input.frame.some(n => !finite(n) || n <= 0) || input.nativeToFrame.length !== 6 ||
      !input.nativeToFrame.every(finite) || input.nativeToFrame[0] <= 0 || input.nativeToFrame[3] <= 0 ||
      input.marks.some(m => [m.fill, m.stroke].some(s => s !== undefined && !isColor(s)))) {
    throw new Error('Invalid source viewport or mark color.');
  }
  return {frame:input.frame, transform:`matrix(${input.nativeToFrame.join(' ')})`, marks:input.marks,
    scoring:[null,null] as [Scalar, Scalar]};
}
