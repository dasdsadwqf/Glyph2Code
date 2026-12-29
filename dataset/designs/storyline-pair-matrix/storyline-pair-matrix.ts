type Point = readonly [number, number];

export type StorylineTriplet = { subject: string; predicate: string; object: string };
type Entity = { id: string; label?: string; color: string };
type Outline = { x: number; y: number; width: number; height: number; radius: number; strokeWidth: number };
type Lane = { left: Point; right: Point; flat: number; shoulder: number; controlX: Point; controlY: Point;
  strokeWidth: number; fill: string; layer: 'entity' | 'inactive' };
type PublicationPath = { from: Point; segments: readonly { end: Point; controls?: readonly [Point, Point] }[];
  width: number; color: string };
export type StorylinePublicationContext = {
  grid: { opacity: number; paths: readonly PublicationPath[] };
  timelines: readonly PublicationPath[];
};

export type StorylinePairMatrixInput = { frame: Point } & (
  { inputKind: 'record'; record: { entities: readonly Entity[]; triplets: readonly StorylineTriplet[] } } |
  { inputKind: 'display-proxy'; record: null; display: { outline: Outline; lanes: readonly Lane[];
    publicationContext?: StorylinePublicationContext } }
);

const gray = '#f2f2f3';
export const pairMatrixStroke = '#50898d';
const validColor = (color: string) => typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color);
const finitePoint = (point: Point) => Array.isArray(point) && point.length === 2 && point.every(Number.isFinite);

function publicationPath(path: PublicationPath) {
  const {from, segments, width, color} = path;
  if (!finitePoint(from) || !validColor(color) || !Number.isFinite(width) || width <= 0 || width > 128 ||
      !Array.isArray(segments) || !segments.length || segments.length > 64) throw new RangeError('Invalid published time path');
  const d = 'M'+from.join(',')+segments.map(({end, controls}) => {
    if (!finitePoint(end) || (controls !== undefined &&
        (!Array.isArray(controls) || controls.length !== 2 || !controls.every(finitePoint)))) {
      throw new RangeError('Invalid published time path coordinates');
    }
    return controls ? `C${controls[0].join(',')} ${controls[1].join(',')} ${end.join(',')}` : 'L'+end.join(',');
  }).join('');
  return {d, width, color};
}

function observedContext(context?: StorylinePublicationContext) {
  if (context === undefined) return null;
  const {grid, timelines} = context;
  if (!grid || !Number.isFinite(grid.opacity) || grid.opacity < 0 || grid.opacity > 1 ||
      !Array.isArray(grid.paths) || grid.paths.length > 32 || !Array.isArray(timelines) || timelines.length > 32) {
    throw new RangeError('Invalid published time background');
  }
  return {grid:{opacity:grid.opacity, paths:grid.paths.map(publicationPath)}, timelines:timelines.map(publicationPath)};
}

function observedLane(lane: Lane) {
  const { left, right, flat, shoulder, controlX, controlY, fill, strokeWidth, layer } = lane;
  if (![left, right, controlX, controlY].every(finitePoint) || !Number.isFinite(flat) || !Number.isFinite(shoulder) ||
      !Number.isFinite(strokeWidth) || strokeWidth <= 0 || !validColor(fill) || !['entity', 'inactive'].includes(layer)) {
    throw new RangeError('Invalid published matrix band data');
  }
  return { fill, strokeWidth, layer,
    path: `M${left[0]},${flat}L${right[0]},${flat}L${right[1]},${shoulder}C${controlX[0]},${controlY[0]} ${controlX[1]},${controlY[1]} ${left[1]},${shoulder}Z` };
}

function displayGeometry(input: Extract<StorylinePairMatrixInput, { inputKind: 'display-proxy' }>) {
  if (input.record !== null) throw new RangeError('Published matrix lacks original triple records');
  const { outline, lanes } = input.display;
  if (!Object.values(outline).every(Number.isFinite) || outline.width <= 0 || outline.height <= 0 ||
      outline.radius < 0 || outline.strokeWidth <= 0 || !Array.isArray(lanes) || lanes.length > 128) {
    throw new RangeError('Invalid published matrix outline');
  }
  return { outline, observedLanes: lanes.map(observedLane), columns: [], entityCount: null, pairCount: null };
}

function pairColumns(entities: readonly Entity[], triplets: readonly StorylineTriplet[]) {
  if (!Array.isArray(entities) || entities.length < 2 || entities.length > 32 ||
      !Array.isArray(triplets) || triplets.length === 0 || triplets.length > 128) {
    throw new RangeError('Provide 2–32 entities and 1–128 relationships');
  }
  const rows = new Map<string, number>();
  for (let i = 0; i < entities.length; i++) {
    const entity = entities[i];
    if (!entity || typeof entity.id !== 'string' || !entity.id.trim() || rows.has(entity.id) || !validColor(entity.color)) {
      throw new RangeError('Duplicate or missing entity ID or invalid color');
    }
    rows.set(entity.id, i);
  }
  const pairs = new Map<string, { a: number; b: number; triplets: StorylineTriplet[] }>();
  for (const triplet of triplets) {
    if (!triplet) throw new RangeError('Relationship requires two distinct known entities and a predicate');
    const start = rows.get(triplet.subject), end = rows.get(triplet.object);
    if (start === undefined || end === undefined || start === end ||
        typeof triplet.predicate !== 'string' || !triplet.predicate.trim()) {
      throw new RangeError('Relationship requires two distinct known entities and a predicate');
    }
    const a = Math.min(start, end), b = Math.max(start, end);
    const key = `${a}:${b}`;
    const pair = pairs.get(key) ?? { a, b, triplets: [] };
    pair.triplets.push(triplet);
    pairs.set(key, pair);
  }
  return [...pairs.values()];
}

function recordGeometry(input: Extract<StorylinePairMatrixInput, { inputKind: 'record' }>) {
  const { entities, triplets } = input.record;
  const pairs = pairColumns(entities, triplets);
  const [width, height] = input.frame;
  const pad = Math.min(width, height) * .08;
  const strokeWidth = Math.min(width, height) * .04;
  const outline = { x: pad, y: pad, width: width - 2 * pad, height: height - 2 * pad, radius: pad, strokeWidth };
  const { x, y } = outline;
  const stepX = outline.width / pairs.length, stepY = outline.height / entities.length;
  const cellHeight = stepY * .76;
  const cellWidth = Math.min(cellHeight, stepX * .76);
  const inkWidth = Math.max(.5, Math.min(cellWidth * .23, strokeWidth * .75));
  const rowY = (row: number) => y + (row + .5) * stepY;
  const columns = pairs.map(({ a, b, triplets }, column) => {
    const cx = x + (column + .5) * stepX;
    const cells = entities.map((entity, index) => ({ id: entity.id, label: entity.label ?? entity.id,
      active: index === a || index === b, color: index === a || index === b ? entity.color : gray,
      x: cx - cellWidth / 2, y: rowY(index) - cellHeight / 2, width: cellWidth, height: cellHeight,
      radius: Math.min(cellHeight, cellWidth) * .24,
    }));
    return { cells, triplets, connector: { x: cx, y1: rowY(a), y2: rowY(b), width: inkWidth } };
  });
  return { outline, columns, observedLanes: [], entityCount: entities.length, pairCount: pairs.length };
}

export function storylinePairMatrixGeometry(input: StorylinePairMatrixInput) {
  if (!input || !finitePoint(input.frame) || input.frame.some(value => value < 16 || value > 2048)) {
    throw new RangeError('Invalid relationship matrix canvas dimensions');
  }
  const geometry = input.inputKind === 'display-proxy' ? displayGeometry(input) : recordGeometry(input);
  const publicationContext = input.inputKind === 'display-proxy' ? observedContext(input.display.publicationContext) : null;
  return { ...geometry, frame: input.frame, publicationContext };
}
