import presets from './touchcounters-applet-print-inputs.json' with { type: 'json' };

type Pair = readonly [number, number];
type BorderRow = readonly [number, number, number];

export interface TouchCountersAppletProfile {
  id: string;
  frame: Pair;
  paperGray: number;
  radialStops: readonly Pair[];
  edgeDepths: readonly (readonly BorderRow[])[];
  identity: { bbox: number[]; asset: string; version: string };
  fixedRGBSha256: string;
  fitExcludedPanel: number;
}

/** Read-only subset of the existing TouchCountersGeometry result. */
export interface TouchCountersAppletGeometry {
  inputKind: 'display-proxy' | 'record';
  mode: 'frequency' | 'temporal';
  frame: Pair;
  recordId: string | null;
  state: string;
  knownLitCount: number;
  overflow: boolean;
  sourceViewport: { transform: readonly [number, number, number, number] } | null;
  layout: { step: Pair };
  cells: readonly { center: { x: number; y: number }; level: number | null }[];
}

export const touchCountersAppletProfiles = presets as unknown as Record<string, TouchCountersAppletProfile>;

const grayscale = (value: number) => Number.isFinite(value) && value >= 0 && value <= 255;
const clamp = (value: number, lower: number, upper: number) => Math.max(lower, Math.min(upper, value));

export function canSampleTouchCountersApplet(
  geometry: TouchCountersAppletGeometry | null | undefined,
  profile: TouchCountersAppletProfile | null | undefined,
): boolean {
  return Boolean(geometry && profile && geometry.inputKind === 'display-proxy'
    && geometry.mode === 'frequency' && geometry.recordId === profile.id && geometry.sourceViewport
    && geometry.frame[0] === profile.frame[0] && geometry.frame[1] === profile.frame[1]
    && geometry.cells.length === 64 && geometry.cells.every(cell => cell.level === 0 || cell.level === 1));
}

function validateProfile(profile: TouchCountersAppletProfile) {
  if (profile.frame.length !== 2 || profile.frame.some(n => !Number.isSafeInteger(n) || n < 1 || n > 1024)
    || !grayscale(profile.paperGray) || profile.edgeDepths.length !== 4
    || profile.edgeDepths.some(side => side.length !== 24 || side.some(row => row.length !== 3 || row.some(v => !grayscale(v))))
    || profile.radialStops.length < 2 || profile.radialStops.length > 64
    || profile.radialStops.some(([r, gray], i) => !Number.isFinite(r) || r < 0 || r > 1
      || (i > 0 && r <= profile.radialStops[i-1]![0]) || !grayscale(gray + profile.paperGray))) {
    throw new Error('Invalid TouchCounters source grayscale or border');
  }
}

function linearProfile(distance: number, stops: readonly Pair[]) {
  const first = stops[0]!;
  if (distance <= first[0]) return first[1];
  for (let i = 1; i < stops.length; i++) {
    const after = stops[i]!;
    if (distance > after[0]) continue;
    const before = stops[i-1]!;
    return before[1] + (after[1]-before[1]) * (distance-before[0]) / (after[0]-before[0]);
  }
  return stops[stops.length-1]![1];
}

function sideGray(edge: readonly BorderRow[], depth: number, normalizedSide: number) {
  const row = edge[depth]!;
  const lane = clamp((normalizedSide-.07) / .86 * row.length-.5,0,row.length-1);
  const from = Math.floor(lane);
  const portion = lane-from;
  return (1-portion)*row[from]! + portion*row[Math.min(from+1,row.length-1)]!;
}

/** The applet is drawn from its 64 states plus publication sampling parameters. */
export function paintTouchCountersApplet(geometry: TouchCountersAppletGeometry, profile: TouchCountersAppletProfile) {
  if (!canSampleTouchCountersApplet(geometry, profile)) throw new Error('TouchCounters source frame and light grid mismatch');
  validateProfile(profile);
  const [width, height] = profile.frame;
  const [sx, sy, tx, ty] = geometry.sourceViewport!.transform;
  const pitch = Math.min(sx*geometry.layout.step[0],sy*geometry.layout.step[1]);
  const dots = geometry.cells.map(cell => ({
    x: sx*cell.center.x+tx, y: sy*cell.center.y+ty, on: cell.level === 1,
  }));
  if (!Number.isFinite(pitch) || pitch <= 0 || dots.some(dot => !Number.isFinite(dot.x) || !Number.isFinite(dot.y))) {
    throw new Error('Invalid TouchCounters light grid position');
  }
  const pixels = new Uint8ClampedArray(width*height*4);
  const base = profile.paperGray;
  const onRadius = .245*pitch;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let squaredDistance = Infinity;
      let on = false;
      for (const dot of dots) {
        const px = x+.5-dot.x;
        const py = y+.5-dot.y;
        const estimate = px*px+py*py;
        if (estimate < squaredDistance) {
          squaredDistance = estimate;
          on = dot.on;
        }
      }
      const distance = Math.sqrt(squaredDistance);
      let gray = on
        ? base+(238-base)*clamp(.5+(onRadius-distance)/7,0,1)
        : base+linearProfile(distance/pitch,profile.radialStops);
      const offsets = [y,height-1-y,x,width-1-x];
      const depth = Math.min(...offsets);
      const side = offsets.indexOf(depth);
      const edge = profile.edgeDepths[side]!;
      if (depth < edge.length) {
        const sideCoordinate = side < 2 ? (x+.5)/width : (y+.5)/height;
        const blend = clamp((edge.length-depth)/8,0,1);
        gray = gray*(1-blend)+sideGray(edge,depth,sideCoordinate)*blend;
      }
      const indexedGray = Math.round(Math.round(gray)/17)*17;
      const i = (y*width+x)*4;
      pixels[i] = indexedGray;
      pixels[i+1] = indexedGray;
      pixels[i+2] = indexedGray;
      pixels[i+3] = 255;
    }
  }
  return { width, height, pixels };
}
