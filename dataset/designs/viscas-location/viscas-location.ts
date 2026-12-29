import { annularPath, polar } from '../_shared/smartadp.ts';

export interface VisCasLocationRecord {
  id: string;
  binCounts: (number | null)[];
  totalEvents: number | null;
}

/** Explicit shared scales for new records. The source figure's scales are unavailable. */
export interface VisCasLocationOptions {
  binLabels: string[];
  binCountReference: number;
  totalReference: number;
  radiusAtReference: number;
  radiusMapping: 'area' | 'radius';
}

export interface VisCasLocationDisplay {
  coreRadius: number;
  coreOpacity: number;
  binOpacities: (number | null)[];
  binLabels?: string[];
}

export interface VisCasLocationData {
  inputKind: 'display-proxy' | 'record';
  record: VisCasLocationRecord | null;
  options: VisCasLocationOptions | null;
  frame: [number, number];
  center: [number, number];
  startAngle: number;
  ringOuterRadius: number;
  ringInnerRadius: number;
  locationColor: string;
  strokeColor: string;
  strokeWidth: number;
  separationColor: string;
  separationWidth: number;
  softness: number;
  background: string;
  display: VisCasLocationDisplay | null;
  referenceCrop?: [number, number, number, number];
  atlasSize?: [number, number];
  sourceEvidence?: unknown;
}

function validateBinLabels(labels: string[]) {
  if (!Array.isArray(labels) || labels.length === 0 || Array.from(labels).some(label => (
    typeof label !== 'string' || label.trim().length === 0
  )) || new Set(labels.map(label => label.trim())).size !== labels.length) {
    throw new Error('Time bin labels must be nonempty and unique');
  }
}

function isCount(value: number | null, reference: number): value is number {
  return value !== null && Number.isSafeInteger(value) && value >= 0 && value <= reference;
}

function projectRecord(data: VisCasLocationData) {
  const { record, options } = data;
  if (!options) throw new Error('Event records require a common scale');
  const { binLabels, binCountReference, totalReference, radiusAtReference, radiusMapping } = options;
  validateBinLabels(binLabels);
  if (!isCount(binCountReference, Number.MAX_SAFE_INTEGER) || binCountReference === 0
    || !isCount(totalReference, Number.MAX_SAFE_INTEGER) || totalReference === 0
    || !Number.isFinite(radiusAtReference) || radiusAtReference <= 0 || radiusAtReference > data.ringInnerRadius
    || (radiusMapping !== 'area' && radiusMapping !== 'radius')) {
    throw new Error('Shared scale requires a valid count limit and center radius');
  }

  if (record === null) {
    const unknown = binLabels.map(() => null);
    return { coreRadius: null, coreOpacity: null, totalEvents: null, binLabels, binCounts: unknown, binOpacities: unknown };
  }
  if (!record || typeof record.id !== 'string' || !record.id.trim()
    || !Array.isArray(record.binCounts) || record.binCounts.length !== binLabels.length) {
    throw new Error('Event records require IDs and one count per bin label');
  }
  const { binCounts, totalEvents } = record;
  if (totalEvents !== null && !isCount(totalEvents, totalReference)) {
    throw new Error('Total events must be a nonnegative integer in range or null');
  }

  let knownSum = 0;
  let complete = true;
  const binOpacities = Array.from(binCounts, count => {
    if (count === null) {
      complete = false;
      return null;
    }
    if (!isCount(count, binCountReference)) {
      throw new Error('Bin counts require in-range nonnegative integers or null');
    }
    knownSum += count;
    return count / binCountReference;
  });
  if (!Number.isSafeInteger(knownSum)
    || (totalEvents !== null && (knownSum > totalEvents || (complete && knownSum !== totalEvents)))) {
    throw new Error('Total events differ from known bin counts');
  }

  const coreOpacity = totalEvents === null ? null : totalEvents / totalReference;
  const coreRadius = coreOpacity === null ? null
    : radiusAtReference * (radiusMapping === 'area' ? Math.sqrt(coreOpacity) : coreOpacity);
  return { coreRadius, coreOpacity, totalEvents, binLabels, binCounts, binOpacities };
}

function projectDisplay(data: VisCasLocationData) {
  if (data.record !== null || data.options !== null) {
    throw new Error('Source approximation requires empty event records and scale');
  }
  const { display } = data;
  const isOpacity = (value: number) => Number.isFinite(value) && value >= 0 && value <= 1;
  if (!display || !Number.isFinite(display.coreRadius) || display.coreRadius < 0
    || display.coreRadius > data.ringInnerRadius || !isOpacity(display.coreOpacity)
    || !Array.isArray(display.binOpacities) || display.binOpacities.length === 0
    || Array.from(display.binOpacities).some(value => value !== null && !isOpacity(value))) {
    throw new Error('Source approximation needs a valid center, radius and opacity');
  }
  const { coreRadius, coreOpacity, binOpacities } = display;
  const binLabels = display.binLabels ?? binOpacities.map((_, index) => String(index + 1));
  validateBinLabels(binLabels);
  if (binLabels.length !== binOpacities.length) throw new Error('Supply one opacity per bin label');
  return { coreRadius, coreOpacity, binLabels, binOpacities, totalEvents: null, binCounts: binLabels.map(() => null) };
}

export function viscasLocationGeometry(data: VisCasLocationData) {
  const { frame, center, startAngle, ringInnerRadius, ringOuterRadius, strokeWidth, separationWidth, softness } = data;
  if (!Array.isArray(frame) || frame.length !== 2 || !Array.isArray(center) || center.length !== 2
    || ![...frame, ...center, startAngle, ringInnerRadius, ringOuterRadius, strokeWidth, separationWidth, softness]
      .every(Number.isFinite)
    || frame.some(value => value <= 0) || ringInnerRadius <= 0 || ringOuterRadius <= ringInnerRadius
    || strokeWidth < 0 || separationWidth < 0 || softness < 0) {
    throw new Error('Location glyph requires valid canvas and ring dimensions');
  }
  if (![data.locationColor, data.strokeColor, data.separationColor, data.background].every(
    color => typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color),
  )) {
    throw new Error('Location colors must be six-digit hexadecimal RGB');
  }
  if (data.inputKind !== 'display-proxy' && data.inputKind !== 'record') throw new Error('Unknown location glyph input type');
  const marks = data.inputKind === 'record' ? projectRecord(data) : projectDisplay(data);
  const [cx, cy] = center;

  // The ring encloses every possible core radius, so changing counts preserves framing.
  const extent = ringOuterRadius + Math.max(strokeWidth, separationWidth) / 2 + softness * 4;
  const left = Math.min(0, cx - extent);
  const top = Math.min(0, cy - extent);
  const width = Math.max(frame[0], cx + extent) - left;
  const height = Math.max(frame[1], cy + extent) - top;
  const viewBox: [number, number, number, number] = [left, top, width, height];
  if (!viewBox.every(Number.isFinite)) throw new Error('Location canvas out of range');

  const precisionError = 'Location ring coordinates exceed numeric precision';
  if (center.some(coordinate => (
    coordinate - ringOuterRadius >= coordinate - ringInnerRadius
    || coordinate - ringInnerRadius >= coordinate
    || coordinate + ringInnerRadius <= coordinate
    || coordinate + ringOuterRadius <= coordinate + ringInnerRadius
  ))) {
    throw new Error(precisionError);
  }

  const step = 360 / marks.binLabels.length;
  const angle = startAngle % 360;
  const path = (start: number, end: number) => {
    const endpoints = [
      polar(cx, cy, ringOuterRadius, start), polar(cx, cy, ringOuterRadius, end),
      polar(cx, cy, ringInnerRadius, start), polar(cx, cy, ringInnerRadius, end),
    ];
    // Coincident endpoints can erase an SVG arc or collapse a sector boundary.
    if (new Set(endpoints.map(({ x, y }) => `${x},${y}`)).size !== endpoints.length) {
      throw new Error(precisionError);
    }
    return annularPath(cx, cy, ringOuterRadius, ringInnerRadius, start, end);
  };
  const bins = marks.binLabels.map((label, index) => {
    const start = angle + index * step;
    const end = angle + (index + 1) * step;
    return {
      label, count: marks.binCounts[index], opacity: marks.binOpacities[index],
      startAngle: start, endAngle: end,
      path: step === 360 ? `${path(start, start + 180)} ${path(start + 180, end)}` : path(start, end),
    };
  });
  const dividers = bins.length === 1 ? [] : bins.map(bin => ({
    inner: polar(cx, cy, ringInnerRadius, bin.startAngle),
    outer: polar(cx, cy, ringOuterRadius, bin.startAngle),
  }));

  return { coreRadius: marks.coreRadius, coreOpacity: marks.coreOpacity, totalEvents: marks.totalEvents, bins, dividers, viewBox };
}

export function viscasLocationFromRecord(
  template: VisCasLocationData, record: VisCasLocationRecord | null, options: VisCasLocationOptions,
): VisCasLocationData {
  const data: VisCasLocationData = { ...template, inputKind: 'record', record, options, display: null };
  viscasLocationGeometry(data);
  return {
    ...data,
    frame: [...template.frame],
    center: [...template.center],
    referenceCrop: template.referenceCrop && [...template.referenceCrop],
    atlasSize: template.atlasSize && [...template.atlasSize],
    record: record === null ? null : { ...record, binCounts: [...record.binCounts] },
    options: { ...options, binLabels: [...options.binLabels] },
  };
}
