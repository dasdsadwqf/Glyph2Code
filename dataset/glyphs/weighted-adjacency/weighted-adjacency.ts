import { labToSrgb } from '../_shared/asymmetric-tensor.ts';

type Frame = readonly [width: number, height: number];
type Bounds = readonly [left: number, top: number, right: number, bottom: number];

interface GrayRectangle {
  bounds: Bounds;
  gray: number;
}

export interface WeightedAdjacencyDisplay {
  inputKind: 'display-proxy';
  frame: Frame;
  backgroundGray: number;
  grid: GrayRectangle;
  outerBounds: Bounds;
  innerBounds: Bounds | null;
  outerGray: number;
  innerGray: number;
  record?: null;
  sourceKey?: string;
}

export interface WeightedAdjacencyRecord {
  graph1Weight: number | null;
  graph2Weight: number | null;
  magnitudeDomain: readonly [lower: number, upper: number];
}

export interface WeightedAdjacencyRecordInput {
  inputKind: 'record';
  record: WeightedAdjacencyRecord;
}

export type WeightedAdjacencyInput = WeightedAdjacencyDisplay | WeightedAdjacencyRecordInput;

interface GraphRectangle extends GrayRectangle {
  graph: 1 | 2;
  weightState: 'known' | 'unknown' | 'display-observed';
}

export interface WeightedAdjacencyGeometry {
  inputKind: WeightedAdjacencyInput['inputKind'];
  viewBox: Bounds;
  backgroundGray: number;
  grid: GrayRectangle | null;
  outer: GraphRectangle;
  inner: GraphRectangle | null;
  record: WeightedAdjacencyRecord | null;
  dominantGraph: 1 | 2 | 'equal' | null;
  sourceKey: string | null;
}

function copyBounds(bounds: Bounds): Bounds {
  return [bounds[0], bounds[1], bounds[2], bounds[3]];
}

function inside(bounds: Bounds, container: Bounds, label: string, strict = false): Bounds {
  if (!Array.isArray(bounds) || bounds.length !== 4 || !Array.from(bounds).every(Number.isFinite)) {
    throw new Error(`${label}需要四个有限坐标`);
  }
  const [left, top, right, bottom] = bounds;
  const room = [left-container[0], top-container[1], container[2]-right, container[3]-bottom];
  if (right <= left || bottom <= top || room.some(margin => strict ? margin <= 0 : margin < 0)) {
    throw new Error(`${label}须位于所属范围内并具有正尺寸`);
  }
  return copyBounds(bounds);
}

function grayChannel(gray: number): number {
  if (!Number.isInteger(gray) || gray < 0 || gray > 255) {
    throw new Error('观测灰度须为 0–255 的整数');
  }
  return gray;
}

function displayGeometry(input: WeightedAdjacencyDisplay): WeightedAdjacencyGeometry {
  if (!Array.isArray(input.frame) || input.frame.length !== 2 || !Array.from(input.frame).every(size => Number.isFinite(size) && size > 0)) {
    throw new Error('源画布须具有有限的正宽和正高');
  }
  if (input.record != null) throw new Error('观测灰度无法提供原始边权重');
  if (input.sourceKey !== undefined && (typeof input.sourceKey !== 'string' || !input.sourceKey.trim())) {
    throw new Error('来源键须为非空字符串');
  }
  const viewBox: Bounds = [0, 0, input.frame[0], input.frame[1]];
  if (!input.grid) throw new Error('需要原窗网格位置和灰度');
  const grid = { bounds: inside(input.grid.bounds, viewBox, '原窗网格'), gray: grayChannel(input.grid.gray) };
  const outerBounds = inside(input.outerBounds, grid.bounds, '网格内的外方块');
  const outerGray = grayChannel(input.outerGray);
  const innerGray = grayChannel(input.innerGray);
  if (input.innerBounds === null && outerGray !== innerGray) {
    throw new Error('不同观测灰度需要明确的内方块边界');
  }
  const innerBounds = input.innerBounds === null ? null : inside(input.innerBounds, outerBounds, '内方块', true);
  return {
    inputKind: 'display-proxy',
    viewBox,
    backgroundGray: grayChannel(input.backgroundGray),
    grid,
    outer: { graph: 2, bounds: outerBounds, gray: outerGray, weightState: 'display-observed' },
    inner: innerBounds && { graph: 1, bounds: innerBounds, gray: innerGray, weightState: 'display-observed' },
    record: null,
    dominantGraph: null,
    sourceKey: input.sourceKey ?? null,
  };
}

function copyRecord(record: WeightedAdjacencyRecord): WeightedAdjacencyRecord {
  if (!record || ![record.graph1Weight, record.graph2Weight].every(weight => weight === null || Number.isFinite(weight))) {
    throw new Error('两个图的边权重须分别为有限数值或 null');
  }
  const domain = record.magnitudeDomain;
  if (!Array.isArray(domain) || domain.length !== 2 || !Array.from(domain).every(Number.isFinite) || domain[0] < 0 || domain[1] <= domain[0]) {
    throw new Error('绝对权重域须为递增的有限非负数值');
  }
  return { graph1Weight: record.graph1Weight, graph2Weight: record.graph2Weight, magnitudeDomain: [domain[0], domain[1]] };
}

function glyphSquare(weight: number | null, graph: GraphRectangle['graph'], domain: WeightedAdjacencyRecord['magnitudeDomain']): GraphRectangle {
  const bounds: Bounds = graph === 1 ? [5, 5, 13, 13] : [1, 1, 17, 17];
  if (weight === null) return { graph, bounds, gray: 217, weightState: 'unknown' };
  const [lo, hi] = domain;
  const magnitude = Math.max(lo, Math.min(hi, Math.abs(weight)));
  // Explicit new-record convention. The paper specifies perceptual lightness, with unpublished numeric calibration.
  const lightness = ((magnitude-lo) / (hi-lo)) * 100;
  return { graph, bounds, gray: Math.round(labToSrgb(lightness, 0, 0)[0]), weightState: 'known' };
}

export function weightedAdjacencyGeometry(data: WeightedAdjacencyInput): WeightedAdjacencyGeometry {
  if (data?.inputKind === 'display-proxy') return displayGeometry(data);
  if (data?.inputKind !== 'record') throw new Error('需要原始权重记录或原窗显示观测');
  const record = copyRecord(data.record);
  const { graph1Weight, graph2Weight, magnitudeDomain } = record;
  let dominantGraph: WeightedAdjacencyGeometry['dominantGraph'] = null;
  if (graph1Weight !== null && graph2Weight !== null) {
    const [first, second] = [Math.abs(graph1Weight), Math.abs(graph2Weight)];
    dominantGraph = first === second ? 'equal' : first > second ? 1 : 2;
  }
  return {
    inputKind: 'record',
    viewBox: [0, 0, 18, 18],
    backgroundGray: 255,
    grid: null,
    outer: glyphSquare(graph2Weight, 2, magnitudeDomain),
    inner: glyphSquare(graph1Weight, 1, magnitudeDomain),
    record,
    dominantGraph,
    sourceKey: null,
  };
}

export function weightedAdjacencyWithRecord(_previous: WeightedAdjacencyInput, record: WeightedAdjacencyRecord): WeightedAdjacencyRecordInput {
  return { inputKind: 'record', record: copyRecord(record) };
}
