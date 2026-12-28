type Point = readonly [number, number];
type Mode = 'bars' | 'graphs';
type Transform = readonly [number, number, number, number];

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
}

interface Line {
  points: readonly Point[];
  color: string;
  width: number;
}

interface Label {
  x: number;
  y: number;
  text: string;
  size: number;
  anchor?: 'start' | 'middle' | 'end';
}

interface MarkLayers {
  background: readonly Box[];
  tracks: readonly Box[];
  fills: readonly Box[];
  axes: readonly Line[];
  graphLines: readonly Line[];
  legend: readonly Line[];
  labels: readonly Label[];
}

interface Group {
  name: string;
  color: string;
  values: readonly (number | null)[];
}

export type PerceptualScalabilityStateInput = {
  mode: Mode;
  frame: Point;
} & ({
  inputKind: 'record';
  record: { years: readonly number[]; groups: readonly Group[] };
} | {
  inputKind: 'display-proxy';
  record: null;
  sourceKey: string;
  display: MarkLayers & { transform: Transform; outline: Box | null };
});

interface PlottedState extends MarkLayers {
  frame: Point;
  transform: Transform;
  outline: Box | null;
  unknownValues: number | null;
}

function line(color: string, width: number, ...points: Point[]): Line {
  return { points, color, width };
}

function seriesSegments(values: Group['values'], xs: readonly number[], limits: Point, color: string) {
  const [top, bottom] = limits;
  const lines: Line[] = [];
  let segment: Point[] = [];
  values.forEach((value, i) => {
    if (value === null) {
      if (segment.length) lines.push({ points: segment, color, width: 1.4 });
      segment = [];
    } else {
      const fraction = value / 100;
      segment.push([xs[i]!, top * fraction + bottom * (1 - fraction)]);
    }
  });
  if (segment.length) lines.push({ points: segment, color, width: 1.4 });
  return lines;
}

function fillColor(value: number) {
  const green = Math.round(228 - 173 * value / 100);
  const blue = Math.round(178 - 107 * value / 100);
  return `rgb(240,${green},${blue})`;
}

export function perceptualScalabilityStateGeometry(input: PerceptualScalabilityStateInput): PlottedState {
  const { frame, mode } = input;
  if (mode !== 'bars' && mode !== 'graphs') throw new RangeError('Invalid state display mode');
  if (!Array.isArray(frame) || frame.length !== 2 || frame.some(n => !Number.isFinite(n) || n < 40 || n > 4096)) {
    throw new RangeError('Invalid state display frame');
  }
  if (input.inputKind === 'display-proxy') {
    if (input.record !== null) throw new RangeError('Published display requires an unknown original record');
    return { frame, ...input.display, unknownValues: null };
  }
  if (input.inputKind !== 'record') throw new RangeError('Invalid state input');

  const { years, groups } = input.record;
  if (!Array.isArray(years) || years.length < 2 || years.length > 32 ||
      years.some((year, i) => !Number.isSafeInteger(year) || year < 0 || year > 9999 || i > 0 && year <= years[i - 1]!)) {
    throw new RangeError('Specify 2–32 increasing integer years');
  }
  if (!Array.isArray(groups) || groups.length < 1 || groups.length > 32 ||
      groups.some(group => typeof group.name !== 'string' || !group.name.trim() || group.name.length > 80 ||
        !/^#[\da-f]{6}$/i.test(group.color) || !Array.isArray(group.values) || group.values.length !== years.length)) {
    throw new RangeError('Specify 1–32 named groups with one color and one value per year');
  }
  if (groups.some(group => group.values.some((v: number | null) => v !== null && (!Number.isFinite(v) || v < 0 || v > 100)))) {
    throw new RangeError('Invalid percentage, expected null or a value from 0 to 100');
  }

  const [width, height] = frame;
  const unknownValues = groups.reduce((n, group) => n + group.values.filter((v: number | null) => v === null).length, 0);
  const plain = { frame, transform: [1, 1, 0, 0] as const, outline: null, unknownValues };
  const labels: Label[] = [];
  if (mode === 'bars') {
    const left = width * .30, plotWidth = width * .67, plotHeight = height * .84;
    const colWidth = plotWidth / years.length, rowHeight = plotHeight / groups.length;
    const tracks: Box[] = [];
    const fills: Box[] = [];
    const labelSize = Math.max(3, Math.min(14, rowHeight * .6, colWidth * .36));
    groups.forEach((group, gi) => {
      const y = 3 + gi * rowHeight;
      labels.push({ x: 3, y: y + rowHeight * .55, text: group.name, size: labelSize });
      group.values.forEach((v: number | null, ti: number) => {
        const x = left + (ti + .18) * colWidth;
        const track = { x, y, width: colWidth * .64, height: rowHeight * .88, fill: '#777777', stroke: '#252525', strokeWidth: .45 };
        tracks.push(track);
        if (v !== null) {
          const fillHeight = track.height * v / 100;
          fills.push({ x, y: y + track.height - fillHeight, width: track.width, height: fillHeight, fill: fillColor(v) });
        }
      });
    });
    years.forEach((year, i) => labels.push({
      x: left + (i + .5) * colWidth, y: height - 3, text: String(year), size: labelSize, anchor: 'middle',
    }));
    return { ...plain, background: [{ x: left, y: 0, width: width - left, height, fill: '#999999' }],
      tracks, fills, labels, axes: [], graphLines: [], legend: [] };
  }
  const left = width * .095, right = width * .75, top = height * .06, bottom = height * .9;
  const xs = years.map(year => left + (right - left) * (year - years[0]!) / (years.at(-1)! - years[0]!));
  const labelSize = Math.max(3, Math.min(13, height / 25, width / 23));
  const axes = [line('#202020', 1.2, [left, top], [left, bottom]),
    line('#202020', 1.2, [left, bottom], [right, bottom])];
  [0, 25, 50, 75, 100].forEach(value => {
    const y = bottom - (bottom - top) * value / 100;
    axes.push(line('#202020', .6, [left - 2, y], [left, y]));
    labels.push({ x: left - 3, y: y + 2, text: String(value), size: labelSize, anchor: 'end' });
  });
  years.forEach((year, i) => {
    if (years.length <= 5 || i % 2 === 0) {
      labels.push({ x: xs[i]!, y: bottom + labelSize + 4, text: String(year), size: labelSize, anchor: 'middle' });
    }
  });
  const sorted = [...groups].sort((a, b) => (b.values.at(-1) ?? -1) - (a.values.at(-1) ?? -1));
  const legend = sorted.map((group, i) => {
    const y = top + (i + 1) * (bottom - top) / (groups.length + 1);
    labels.push({ x: right + 14, y: y + 2, text: group.name, size: labelSize });
    return line(group.color, 1.3, [right + 4, y], [right + 12, y]);
  });
  const graphLines = groups.flatMap(group => seriesSegments(group.values, xs, [top, bottom], group.color));
  return { ...plain, background: [], tracks: [], fills: [], axes, graphLines, legend, labels };
}
