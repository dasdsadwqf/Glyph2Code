type Point = [number, number];
type Vector = [number, number, number];

export interface StrainPrintSurface {
  intervals: number;
  center: Point;
  axes: [Point, Point, Point];
  front: Vector;
  lineWidth: number;
  diffuse: Vector;
  highlight: Vector;
  highlightIntensity: number;
  highlightExponent: number;
  lighting?: 'opposed-quantized';
}

export function strainPrintFaces(surface: StrainPrintSurface) {
  const values = (value: unknown, size: number): value is number[] =>
    Array.isArray(value) && value.length === size && value.every(Number.isFinite);
  const d = surface;
  if (!d || !values(d.center, 2) || !Array.isArray(d.axes) || d.axes.length !== 3 ||
      !d.axes.every(axis => values(axis, 2)) || !values(d.front, 3) || !Math.hypot(...d.front) ||
      !values(d.diffuse, 3) || !values(d.highlight, 3) ||
      !Number.isFinite(d.lineWidth) || d.lineWidth <= 0 || !Number.isFinite(d.highlightIntensity) || d.highlightIntensity < 0 ||
      !Number.isFinite(d.highlightExponent) || d.highlightExponent <= 0 ||
      (d.lighting !== undefined && d.lighting !== 'opposed-quantized') ||
      !Number.isInteger(d.intervals) || d.intervals < 3 || d.intervals > 96) {
    throw Error('Invalid printed ellipsoid parameters');
  }
  const rowX = d.axes.map(axis => axis[0]);
  const rowY = d.axes.map(axis => axis[1]);
  const [ax, bx, cx] = rowX;
  const [ay, by, cy] = rowY;
  if (!Math.hypot(bx! * cy! - cx! * by!, cx! * ay! - ax! * cy!, ax! * by! - bx! * ay!)) {
    throw Error('The printed ellipsoid projection must span two dimensions');
  }
  const n = d.intervals;
  const opposed = d.lighting === 'opposed-quantized';
  const sphere = (ring: number, slot: number): Vector => {
    const p = Math.PI * ring / n;
    const q = 2 * Math.PI * (slot % n) / n;
    return [Math.cos(p), Math.sin(p) * Math.cos(q), Math.sin(p) * Math.sin(q)];
  };
  const dot = (a: readonly number[], b: Vector) => a[0]! * b[0] + a[1]! * b[1] + a[2]! * b[2];
  const grid = Array.from({length: n + 1}, (_, ring) => Array.from({length: n}, (_, slot) => {
    const p = sphere(ring, slot);
    return [d.center[0] + dot(rowX, p), d.center[1] + dot(rowY, p)].map(value => value.toFixed(3)).join(',');
  }));
  const faces = [];
  for (let ring = 0; ring < n; ring++) {
    for (let slot = 0; slot < n; slot++) {
      const next = (slot + 1) % n;
      const a = grid[ring]!, b = grid[ring + 1]!;
      const normal = sphere(ring + .5, slot + .5);
      const lightingNormal = opposed ? sphere(ring + 1, slot + .5) : normal;
      const highlight = dot(d.highlight, lightingNormal);
      const specular = opposed ? Math.abs(highlight) : Math.max(0, highlight);
      const shade = 89 + Math.max(0, dot(d.diffuse, lightingNormal)) + d.highlightIntensity * specular ** d.highlightExponent;
      if (!Number.isFinite(shade)) throw Error('Printed ellipsoid lighting out of range');
      const gray = opposed ? Math.round(shade * 63 / 255) * 255 / 63 : shade;
      faces.push({
        points: [a[slot], a[next], b[next], b[slot]].join(' '),
        shade: Math.min(255, Math.round(gray)),
        depth: dot(d.front, normal),
      });
    }
  }
  return faces.sort((a, b) => a.depth - b.depth);
}
