import {agentVisColor} from '../_shared/agent-vis.ts';

type Point = readonly [number, number];
type Outline = {center: Point; radius: number; width: number; color: string};
type Distance = {kind: 'aggregate'; value: number} | {kind: 'dimensions'; values: readonly (number | null)[]};

export type CohortBiasInput =
  | {
    inputKind: 'display-proxy';
    record: {cohortId: null; cohortSize: null; aggregateDistance: null};
    display: {frame: Point; center: Point; fillRadius: number; fill: string; outline: Outline};
  }
  | {
    inputKind: 'record';
    record: {id?: string; cohortSize: number | null; distance: Distance | null};
    options: {
      frame: Point; center: Point; outerRadius: number; outlineWidth: number;
      referenceCohortSize: number; distanceMax: number;
    };
  };

type CohortBiasGeometry = {
  inputKind: CohortBiasInput['inputKind'];
  state: 'display' | 'known' | 'partial' | 'unknown';
  frame: Point;
  center: Point;
  diskRadius: number | null;
  diskColor: string;
  outline: Outline;
  cohortSize: number | null;
  aggregateDistance: number | null;
};

const COORD_LIMIT = 32768;
const DISTANCE_COLORS = [{at: 0, color: '#999999'}, {at: 1, color: '#95302f'}];

function bounded(value: number, minimum: number, maximum: number, field: string) {
  if (!Number.isFinite(value) || value < minimum || value > maximum) throw new Error('Invalid ' + field);
  return value;
}

function point(value: Point, minimum = -COORD_LIMIT): Point {
  if (!Array.isArray(value) || value.length !== 2) throw new Error('Invalid point');
  return [bounded(value[0], minimum, COORD_LIMIT, 'coordinate'), bounded(value[1], minimum, COORD_LIMIT, 'coordinate')];
}

function swatch(value: string) {
  if (typeof value !== 'string' || !/^#[\da-f]{6}$/i.test(value)) throw new Error('Invalid RGB swatch');
  return value;
}

export function generalizedCohortDistance(values: readonly (number | null)[]): number | null {
  if (!Array.isArray(values)) throw new Error('Expected an array of Hellinger distances');
  let max = 0;
  let complete = values.length > 0;
  for (const value of values) {
    if (value === null) complete = false;
    else max = Math.max(max, bounded(value, 0, 1, 'Hellinger distance'));
  }
  if (!complete) return null;
  if (max === 0) return 0;
  const normalizedPowerSum = values.reduce<number>((sum, value) => sum + (value! / max) ** 8, 0);
  return max * (normalizedPowerSum / values.length) ** (1 / 8);
}

function measureDistance(input: Distance | null) {
  if (input === null) return null;
  if (input.kind === 'aggregate') return bounded(input.value, 0, 1, 'aggregate distance');
  if (input.kind === 'dimensions') return generalizedCohortDistance(input.values);
  throw new Error('Unknown distance input');
}

function projectSource(data: Extract<CohortBiasInput, {inputKind: 'display-proxy'}>): CohortBiasGeometry {
  const {record, display} = data;
  if (!record || record.cohortId !== null || record.cohortSize !== null || record.aggregateDistance !== null) {
    throw new Error('The original cohort attributes remain unknown');
  }
  const {outline} = display;
  return {inputKind: data.inputKind, state: 'display', frame: point(display.frame, 1), center: point(display.center),
    diskRadius: bounded(display.fillRadius, 0, COORD_LIMIT, 'display disk radius'), diskColor: swatch(display.fill),
    outline: {center: point(outline.center), radius: bounded(outline.radius, .001, COORD_LIMIT, 'outline radius'),
      width: bounded(outline.width, .001, COORD_LIMIT, 'outline width'), color: swatch(outline.color)},
    cohortSize: null, aggregateDistance: null};
}

function projectRecord(data: Extract<CohortBiasInput, {inputKind: 'record'}>): CohortBiasGeometry {
  const {record, options} = data;
  const {cohortSize, distance} = record;
  const center = point(options.center), frame = point(options.frame, 1);
  const maxCohort = options.referenceCohortSize;
  if (!Number.isSafeInteger(maxCohort) || maxCohort <= 0 ||
      (cohortSize !== null && (!Number.isSafeInteger(cohortSize) || cohortSize < 0 || cohortSize > maxCohort))) {
    throw new Error('Cohort count requires an explicit positive reference count at least as large');
  }
  const outer = bounded(options.outerRadius, .001, COORD_LIMIT, 'outline radius');
  const width = bounded(options.outlineWidth, .001, outer, 'outline width');
  const distanceMax = bounded(options.distanceMax, Number.MIN_VALUE, 1, 'distance scale maximum');
  const aggregateDistance = measureDistance(distance);
  const diskRadius = cohortSize === null ? null : outer * Math.sqrt(cohortSize / maxCohort);
  const diskColor = aggregateDistance === null ? '#c9c9c9' :
    agentVisColor(DISTANCE_COLORS, Math.min(aggregateDistance / distanceMax, 1));
  const hasSize = cohortSize !== null, hasDistance = aggregateDistance !== null;
  return {inputKind: data.inputKind, state: hasSize && hasDistance ? 'known' : hasSize || hasDistance ? 'partial' : 'unknown',
    frame, center, diskRadius, diskColor, outline: {center, radius: outer, width, color: '#001200'},
    cohortSize, aggregateDistance};
}

export function cohortBiasGeometry(data: CohortBiasInput): CohortBiasGeometry {
  if (data?.inputKind === 'display-proxy') return projectSource(data);
  if (data?.inputKind === 'record') return projectRecord(data);
  throw new Error('Unknown cohort glyph input');
}
