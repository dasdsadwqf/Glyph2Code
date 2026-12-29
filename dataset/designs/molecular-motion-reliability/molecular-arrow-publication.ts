type Point = readonly [number, number];
type Color = `#${string}`;
type OutlineStroke = { points: readonly Point[]; width: number; color: Color };
type StripePlane = { points: readonly Point[]; gradient: Point; base: Color; shade: Color };
type RibbonPolygon = { points: readonly Point[]; fill: Color };
type MaterialTransfer = {
  stationType: 'horizontal' | 'vertical'; centers: readonly Point[]; start: number; end: number;
  distances: readonly number[]; deltas: readonly (readonly [number, number, number])[];
};
export interface MolecularPublicationProfile {
  caseId: string;
  frame: Point;
  fit: { points: readonly Point[]; outlineStrokes: readonly OutlineStroke[]; stripePlanes: readonly (StripePlane | null)[] };
  sigma: number;
  ribbonPolygons?: readonly RibbonPolygon[];
  materialTransfers?: readonly MaterialTransfer[];
  fitBarStrokes?: readonly OutlineStroke[];
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const pointList = (points: readonly Point[]) => points.map(point => point.join(',')).join(' ');
const role = (name: string) => `[data-molecular-motion-role="${name}"]`;

export function molecularPublicationSvg(source: SVGSVGElement, profile: MolecularPublicationProfile) {
  const svg = source.cloneNode(true) as SVGSVGElement;
  const [width, height] = profile.frame;
  if (source.getAttribute('data-input-kind') !== 'display-proxy' || source.getAttribute('viewBox') !== `0 0 ${width} ${height}`) {
    throw Error('Published projection incompatible with current data.');
  }
  const edge = svg.querySelector<SVGPolylineElement>(role('arrow-edge'));
  const stripes = Array.from(svg.querySelectorAll(role('reliability-stripe')));
  const defs = svg.querySelector('defs');
  if (profile.ribbonPolygons) {
    const ribbon = svg.querySelector(role('ribbon'));
    if (!ribbon) throw Error('Missing source trajectory band.');
    const polygons = profile.ribbonPolygons.map(({ points, fill }) => {
      const polygon = document.createElementNS(SVG_NS, 'polygon');
      polygon.setAttribute('points', pointList(points));
      polygon.setAttribute('fill', fill);
      return polygon;
    });
    ribbon.replaceChildren(...polygons);
  }
  if (profile.fitBarStrokes) {
    const bars = Array.from(svg.querySelectorAll(role('fit-bar')));
    if (bars.length !== profile.fitBarStrokes.length) throw Error('Published residual line count changed.');
    for (const [index, stroke] of profile.fitBarStrokes.entries()) {
      const bar = bars[index]!;
      bar.setAttribute('points', pointList(stroke.points));
      bar.setAttribute('stroke', stroke.color);
      bar.setAttribute('stroke-width', String(stroke.width));
    }
  }
  if (!edge || !defs || stripes.length !== profile.fit.stripePlanes.length) throw Error('Source outline and stripe layer counts changed.');
  for (const surface of Array.from(svg.querySelectorAll(`defs clipPath polygon, ${role('arrow-body')}`))) {
    surface.setAttribute('points', pointList(profile.fit.points));
  }
  for (const stroke of profile.fit.outlineStrokes) {
    const part = edge.cloneNode(true) as SVGPolylineElement;
    part.setAttribute('points', pointList(stroke.points));
    part.setAttribute('stroke', stroke.color);
    part.setAttribute('stroke-width', String(stroke.width));
    edge.before(part);
  }
  edge.remove();
  profile.fit.stripePlanes.forEach((plane, index) => {
    if (!plane) return;
    const gradient = document.createElementNS(SVG_NS, 'linearGradient');
    const id = `publication-reliability-${index}`;
    for (const [name, value] of Object.entries({ id, gradientUnits: 'userSpaceOnUse', x1: plane.gradient[0],
      x2: plane.gradient[1], y1: 0, y2: 0 })) gradient.setAttribute(name, String(value));
    [plane.base, plane.shade].forEach((color, stopIndex) => {
      const stop = document.createElementNS(SVG_NS, 'stop');
      stop.setAttribute('offset', String(stopIndex));
      stop.setAttribute('stop-color', color);
      gradient.append(stop);
    });
    defs.append(gradient);
    const shape = document.createElementNS(SVG_NS, 'polygon');
    shape.setAttribute('points', pointList(plane.points));
    shape.setAttribute('fill', `url(#${id})`);
    shape.setAttribute('data-molecular-motion-role', 'reliability-stripe');
    stripes[index]!.replaceWith(shape);
  });
  svg.setAttribute('width', String(width));
  svg.setAttribute('height', String(height));
  svg.setAttribute('preserveAspectRatio', 'none');
  return svg;
}

function interpolateCenters(station: number, centers: readonly Point[]) {
  const first = centers[0]!;
  if (station <= first[0]) return first[1];
  for (let index = 1; index < centers.length; index++) {
    const previous = centers[index - 1]!;
    const current = centers[index]!;
    if (station <= current[0]) {
      const weight = (station - previous[0]) / (current[0] - previous[0]);
      return previous[1] + weight * (current[1] - previous[1]);
    }
  }
  return centers[centers.length - 1]![1];
}

function materialPixels(source: Uint8ClampedArray, width: number, height: number, transfers: readonly MaterialTransfer[]) {
  const rgb = new Float64Array(source);
  for (const transfer of transfers) {
    const { centers, distances, deltas, start, end, stationType } = transfer;
    const vertical = stationType === 'vertical';
    const stations = vertical ? height : width;
    const cross = vertical ? width : height;
    const entry = distances[0]! - 1.2;
    const last = distances.length - 1;
    const exit = distances[last]! + 1.2;
    const ticks = [entry, ...distances, exit];
    const offsets = [deltas[0]!, ...deltas, [0, 0, 0] as const];
    for (let u = Math.max(0, Math.ceil(start - 2.5)); u < stations && u + 0.5 <= end + 2; u++) {
      const boundary = interpolateCenters(u + 0.5, centers);
      for (let v = Math.max(0, Math.ceil(boundary - exit - 0.5));
        v < cross && boundary - v - 0.5 >= entry; v++) {
        const depth = boundary - (v + 0.5);
        const index = (vertical ? u * width + v : v * width + u) * 4;
        if (rgb[index + 1]! - rgb[index]! <= 116 || rgb[index + 1]! - rgb[index + 2]! <= 110) continue;
        let segment = 1;
        while (segment < ticks.length - 1 && depth > ticks[segment]!) segment++;
        const weight = (depth - ticks[segment - 1]!) / (ticks[segment]! - ticks[segment - 1]!);
        for (let channel = 0; channel < 3; channel++) {
          const previous = offsets[segment - 1]![channel]!;
          const next = offsets[segment]![channel]!;
          rgb[index + channel]! += previous + weight * (next - previous);
        }
      }
    }
  }
  source.set(rgb);
}

/** CPU reference for the two nearest-edge five-tap passes in source-frame sRGB. */
export function gaussianPixels(source: Uint8ClampedArray, width: number, height: number, sigma: number) {
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width <= 0 || height <= 0
    || width * height * 4 !== source.length || !Number.isFinite(sigma) || sigma <= 0) throw Error('Invalid source pixel settings.');
  const offsets = [-2, -1, 0, 1, 2];
  const k = offsets.map(delta => Math.exp(-0.5 * (delta / sigma) ** 2));
  const norm = k.reduce((a, b) => a + b, 0);
  const weights = k.map(value => value / norm);
  const temp = new Float64Array(source.length);
  const result = new Uint8ClampedArray(source.length);
  const bound = (value: number, limit: number) => Math.max(0, Math.min(limit - 1, value));
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4;
      for (let channel = 0; channel < 3; channel++) {
        for (let i = 0; i < 5; i++) temp[index + channel]! += source[(bound(y + offsets[i]!, height) * width + x) * 4 + channel]! * weights[i]!;
      }
    }
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4;
      for (let channel = 0; channel < 3; channel++) {
        let value = 0;
        for (let i = 0; i < 5; i++) value += temp[(y * width + bound(x + offsets[i]!, width)) * 4 + channel]! * weights[i]!;
        result[index + channel] = value;
      }
      result[index + 3] = source[index + 3]!;
    }
  }
  return result;
}

export async function molecularPublicationImage(source: SVGSVGElement, profile: MolecularPublicationProfile) {
  const svg = molecularPublicationSvg(source, profile);
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = profile.frame;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw Error('Browser could not initialize the molecular diagram canvas.');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    if (profile.materialTransfers) {
      materialPixels(pixels.data, canvas.width, canvas.height, profile.materialTransfers);
    }
    pixels.data.set(gaussianPixels(pixels.data, canvas.width, canvas.height, profile.sigma));
    return pixels;
  } finally {
    URL.revokeObjectURL(url);
  }
}
