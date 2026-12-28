import { demoWizGeometry, type DemoWizInput } from '../_shared/demowiz-timing.ts';

type Point = readonly [number, number];
type RGB = readonly [number, number, number];
type Frame = readonly [x: number, y: number, width: number, height: number];
interface Paint {
  readonly seqno: number;
  readonly role: 'progress-fill' | 'arrow-outline' | 'context';
  readonly color: RGB;
  readonly points: readonly Point[];
}

export interface DemoWizProgressPublicationPlan {
  readonly sourceKey: string;
  readonly frame: Frame;
  readonly paints: readonly Paint[];
}

export interface DemoWizProgressPublicationRaster {
  readonly frame: Frame;
  readonly rgba: Uint8ClampedArray;
}

// Publication provenance: MuPDF 1.28.2 graphics AA8 uses a 17×15 lattice.
// https://github.com/ArtifexSoftware/mupdf/blob/1.28.2/source/fitz/draw-rasterize.c
export const demoWizProgressPublicationProfile = 'pdf-aa8-lattice-17x15-opaque-nonzero-v1' as const;
const columns = 17;
const rows = 15;
const fullCoverage = columns * rows;
const maxRasterPixels = 4_194_304;
// Leave enough headroom for exact products of differences of quantized edges.
const maxLatticeCoordinate = Math.floor(Math.sqrt(Number.MAX_SAFE_INTEGER) / 4);

function checkedFrame(frame: Frame) {
  if (!Array.isArray(frame) || frame.length !== 4 || !frame.every(Number.isSafeInteger)) {
    throw Error('The publication frame must be an integer rectangle');
  }
  const [x, y, w, h] = frame;
  if (w < 1 || h < 1 || w * h > maxRasterPixels ||
      Math.max(Math.abs(x), Math.abs(x + w)) * columns > maxLatticeCoordinate ||
      Math.max(Math.abs(y), Math.abs(y + h)) * rows > maxLatticeCoordinate) {
    throw Error('The publication frame exceeds the raster bounds');
  }
}

function lattice(vertex: Point): Point {
  if (!Array.isArray(vertex) || vertex.length !== 2 || !vertex.every(Number.isFinite)) {
    throw Error('Publication polygon vertices require two finite coordinates');
  }
  const x = Math.floor(vertex[0] * columns), y = Math.floor(vertex[1] * rows);
  if (Math.max(Math.abs(x), Math.abs(y)) > maxLatticeCoordinate) {
    throw Error('Publication polygon exceeds the exact raster coordinate range');
  }
  return [x, y];
}

/** Nonzero winding on the quantized polygon, integrated as horizontal strips. */
export function demoWizPublicationCoverage(points: readonly Point[], frame: Frame): Uint8Array {
  checkedFrame(frame);
  if (!Array.isArray(points) || points.length < 3) throw Error('A publication polygon needs at least three vertices');
  const vertices = points.map(lattice);
  const [left, top, width, height] = frame;
  const alpha = new Uint8Array(width * height);
  const leftSample = left * columns, rightSample = (left + width) * columns;
  const edges = vertices.flatMap(([x, y], i) => {
    const [u, v] = vertices[(i + 1) % vertices.length];
    if (y === v) return [];
    return y < v ? [{ x, y, dx: u - x, endY: v, direction: 1 }] :
      [{ x: u, y: v, dx: x - u, endY: y, direction: -1 }];
  });
  const firstRow = edges.reduce((value, edge) => Math.min(value, edge.y), (top + height) * rows);
  const lastRow = edges.reduce((value, edge) => Math.max(value, edge.endY), top * rows);
  for (let row = Math.max(top * rows, firstRow); row < Math.min((top + height) * rows, lastRow); row++) {
    const crossings = edges.filter(edge => edge.y <= row && row < edge.endY).map(edge => ({
      x: edge.x + Math.ceil(edge.dx * (row - edge.y) / (edge.endY - edge.y)), direction: edge.direction,
    }));
    crossings.sort((a, b) => a.x - b.x);
    let winding = 0, entry = 0;
    const offset = (Math.floor(row / rows) - top) * width;
    for (const { x, direction } of crossings) {
      if (winding === 0) entry = x;
      winding += direction;
      if (winding !== 0) continue;
      const start = Math.max(entry, leftSample), end = Math.min(x, rightSample);
      if (start >= end) continue;
      const lastColumn = Math.ceil(end / columns);
      for (let col = Math.floor(start / columns); col < lastColumn; col++) {
        const span = Math.min(end, (col + 1) * columns) - Math.max(start, col * columns);
        alpha[offset + col - left] += span;
      }
    }
  }
  return alpha;
}

function publicationColor(channels: RGB): RGB {
  // Quantize normalized PDF DeviceRGB channel values once, before alpha mixing.
  return [Math.floor(channels[0] * 255), Math.floor(channels[1] * 255), Math.floor(channels[2] * 255)];
}

export function planDemoWizProgressPublication(input: DemoWizInput): DemoWizProgressPublicationPlan {
  if (input?.inputKind !== 'display-proxy' || input.mode !== 'progress') {
    throw Error('Publication sampling requires source progress polygons');
  }
  const source = demoWizGeometry(input);
  checkedFrame(source.viewBox);
  const [x, y] = source.viewBox;
  const [a, b, c, d, tx, ty] = source.nativeToViewport!;
  if (x !== 0 || y !== 0 || a !== 4 || d !== 4 || b !== 0 || c !== 0 ||
      !Number.isSafeInteger(tx) || !Number.isSafeInteger(ty)) {
    throw Error('Publication sampling requires the registered integer 4 px/pt original viewport');
  }
  const { observation, context } = input;
  const colors = new Map(context?.map(mark => [mark.seqno, mark.rgb] as const));
  colors.set(observation.greenSeqno, observation.greenPdfRgb);
  colors.set(observation.outlineSeqno, [0, 0, 0]);
  const paints = source.marks.map((mark): Paint => {
    if (mark.kind !== 'polygon' || mark.seqno === undefined ||
        (mark.role !== 'progress-fill' && mark.role !== 'arrow-outline' && mark.role !== 'context')) {
      throw Error('Expected an opaque source progress polygon');
    }
    const points = mark.points.map(([x, y]): Point => [a * x + tx, d * y + ty]);
    points.forEach(lattice);
    return { seqno: mark.seqno, role: mark.role, color: publicationColor(colors.get(mark.seqno)!), points };
  });
  return { sourceKey: input.sourceKey, frame: [...source.viewBox], paints };
}

/** A separate frame and sequence filter are used only for independent paint-isolation probes. */
export function renderDemoWizProgressPublication(
  plan: DemoWizProgressPublicationPlan,
  probe?: { frame?: Frame; seqnos?: readonly number[] },
): DemoWizProgressPublicationRaster {
  const frame = probe?.frame ?? plan.frame;
  checkedFrame(frame);
  const include = probe?.seqnos;
  if (include?.some(seqno => !plan.paints.some(mark => mark.seqno === seqno))) {
    throw Error('Publication probe references an unknown paint seqno');
  }
  const rgba = new Uint8ClampedArray(frame[2] * frame[3] * 4).fill(255);
  for (const { seqno, points, color } of plan.paints) {
    if (include && !include.includes(seqno)) continue;
    const alpha = demoWizPublicationCoverage(points, frame);
    for (let i = 0; i < alpha.length; i++) {
      const coverage = alpha[i];
      if (coverage === 0) continue;
      const dst = i * 4;
      const background = fullCoverage - coverage;
      for (let c = 0; c < 3; c++) {
        rgba[dst + c] = Math.round((rgba[dst + c] * background + color[c] * coverage) / fullCoverage);
      }
    }
  }
  return { frame: [...frame], rgba };
}

export function paintDemoWizProgressPublication(canvas: HTMLCanvasElement, plan: DemoWizProgressPublicationPlan): void {
  const context = canvas.getContext('2d');
  if (!context) throw Error('The publication canvas is unavailable');
  const { frame: [, , width, height], rgba } = renderDemoWizProgressPublication(plan);
  const image = context.createImageData(width, height);
  image.data.set(rgba);
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  context.putImageData(image, 0, 0);
}
