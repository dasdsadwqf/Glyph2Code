import {tensorCamera} from './general-tensor-3d.ts';
import {manifoldNormalLighting, sampleManifoldPrintGrid, softenManifoldPublication,
  type ManifoldNormalLighting, type ManifoldPrintGrid} from './eigenvalue-manifold-lighting.ts';
import {frontSurface, type RasterVertex} from './surface-raster.ts';
import {superellipsoidPoint, type Vec3} from './tensor.ts';

type Pair = readonly [number, number];
type Bounds = readonly [number, number, number, number];
type Basis = readonly [Vec3, Vec3, Vec3];
type Axis = 'major' | 'middle' | 'minor';
type BandAxis = Exclude<Axis, 'middle'>;
type GlyphFamily = 'deviator' | 'comparison-superquadric';
export type DeviatorClass =
  'linear-degenerate' | 'linear-nondegenerate' | 'neutral' | 'planar-nondegenerate' | 'planar-degenerate';

const AXES = {major: 0, middle: 1, minor: 2} as const;
const IDENTITY: Basis = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const CLASS_DEFINITIONS = {
  'linear-degenerate': {mode: 1, interval: null, axis: 'major', bands: ['major']},
  'linear-nondegenerate': {mode: null, interval: [0, 1], axis: 'major', bands: ['major']},
  neutral: {mode: 0, interval: null, axis: 'middle', bands: ['major', 'minor']},
  'planar-nondegenerate': {mode: null, interval: [-1, 0], axis: 'minor', bands: ['minor']},
  'planar-degenerate': {mode: -1, interval: null, axis: 'minor', bands: ['minor']},
} as const satisfies Record<DeviatorClass, {
  mode: number | null; interval: Pair | null; axis: Axis; bands: readonly BandAxis[];
}>;

type Material = {
  body?: string;
  majorBand?: string;
  minorBand?: string;
  ambient?: number;
  diffuse?: number;
  specular?: number;
  shininess?: number;
};

export type EigenvalueManifoldOptions = {
  frame: Pair;
  center: Pair;
  scale: number;
  camera: Vec3;
  light?: Vec3;
  material?: Material;
  background?: string;
  supersampling?: 1 | 2;
  /** Enables the Kindlmann comparison for new positive spectra. Its sharpness is caller supplied. */
  comparison?: {sharpness: number};
};

export type EigenvalueManifoldRecord = {
  id?: string;
  sortedEigenvalues: Vec3 | null;
  eigenbasis?: Basis;
};

export type EigenvalueManifoldSourceRecord = {
  deviatorClass: DeviatorClass;
  mode: number | null;
  openModeInterval: Pair | null;
  sortedUnitFrobeniusDeviatorEigenvalues: Vec3 | null;
  originalSortedTensorEigenvalues?: null;
  originalDeviatorNorm?: null;
  originalIsotropyIndex?: null;
  originalTrace?: null;
  originalEigenbasis?: null;
  originalTensorEntries?: null;
  originalCamera?: null;
  originalMaterialAndLights?: null;
  originalSuperquadricCoefficients?: null;
};

export type EigenvalueManifoldDisplay = Omit<EigenvalueManifoldOptions, 'scale'> & {
  family: GlyphFamily;
  radii: Vec3;
  shapeExponents: Pair;
  bodyAxis?: Axis;
  scale?: number;
  clipRect?: Bounds;
  bandFractions?: Partial<Record<BandAxis, number>>;
  normalLighting?: ManifoldNormalLighting;
};

type SourceEvidence = {documentSha256: string; caseKey: string};
type RawInput = {inputKind: 'raw'; record: EigenvalueManifoldRecord; options: EigenvalueManifoldOptions};
type SourceInput = {inputKind: 'source'; record: EigenvalueManifoldSourceRecord;
  display: EigenvalueManifoldDisplay; sourceEvidence?: SourceEvidence};
export type EigenvalueManifoldData = RawInput | SourceInput;

type ModeState = 'unknown' | 'zero-deviator' | 'ready';
type TensorMode = {state: ModeState; mode: number | null; deviatorClass: DeviatorClass | null; unitDeviator: Vec3 | null};
type ReadMaterial = {body: Vec3; majorBand: Vec3; minorBand: Vec3;
  ambient: number; diffuse: number; specular: number; shininess: number};
type RenderOptions = {
  frame: Pair; center: Pair; scale: number; camera: Vec3; basis: Basis; light: Vec3; material: ReadMaterial;
  background: Vec3; supersampling: 1 | 2 | 4; clipRect: Bounds | null; bandFractions: Record<BandAxis, number>;
  normalLighting?: (normal: Vec3) => number;
  printSamplingSigma: number;
  printGrid?: ManifoldPrintGrid;
};

export type EigenvalueManifoldGeometry = TensorMode & {
  inputKind: EigenvalueManifoldData['inputKind'];
  family: GlyphFamily;
  modeEvidence: 'computed' | 'published' | 'class-interval' | 'unavailable';
  openModeInterval: Pair | null;
  viewBox: readonly [0, 0, number, number];
  bodyAxis: Axis | null;
  bandAxes: readonly BandAxis[];
  radii: Vec3 | null;
  shapeExponents: Pair | null;
  sourceEvidence: SourceEvidence | null;
  render: RenderOptions;
};

export type EigenvalueManifoldPixels = Omit<EigenvalueManifoldGeometry, 'render'> & {
  width: number; height: number; pixels: Uint8ClampedArray; clipped: boolean;
  inkPixels: number; majorBandPixels: number; minorBandPixels: number;
};

function finiteTuple(value: unknown, length: number, field: string): number[] {
  if (!Array.isArray(value) || value.length !== length ||
      Array.from(value).some(entry => typeof entry !== 'number' || !Number.isFinite(entry))) {
    throw new Error(field + ' must contain ' + length + ' finite numbers');
  }
  return [...value];
}

function bounded(value: number, min: number, max: number, field: string): number {
  if (!Number.isFinite(value) || value < min || value > max) throw new Error(field + ' is outside its supported range');
  return value;
}

function dot([ax, ay, az]: Vec3, [bx, by, bz]: Vec3) { return ax * bx + ay * by + az * bz; }

function unit([x, y, z]: Vec3): Vec3 {
  const length = Math.hypot(x, y, z);
  return length ? [x / length, y / length, z / length] : [0, 0, 0];
}

function componentMap(f: (index: 0 | 1 | 2) => number): Vec3 { return [f(0), f(1), f(2)]; }

function color(value: string): Vec3 {
  if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) throw new Error('color must be a hex RGB triplet');
  return componentMap(i => Number.parseInt(value.slice(1 + 2 * i, 3 + 2 * i), 16));
}

export function tracelessTensorModes(eigenvalues: Vec3 | null): TensorMode {
  if (eigenvalues === null) return {state: 'unknown', mode: null, unitDeviator: null, deviatorClass: null};
  const [a, b, c] = finiteTuple(eigenvalues, 3, 'sorted eigenvalues') as unknown as Vec3;
  if (!(a >= b && b >= c)) throw new Error('eigenvalues must be sorted in descending order');
  if (a === c) return {state: 'zero-deviator', mode: null, unitDeviator: null, deviatorClass: null};
  // Work with gaps so small deviators are not lost when the isotropic part is large.
  const directHead = a - b, directTail = b - c;
  const valueScale = Math.max(Math.abs(a), Math.abs(b), Math.abs(c));
  const safeGap = (direct: number, upper: number, lower: number) =>
    Number.isFinite(direct) ? direct / valueScale : upper / valueScale - lower / valueScale;
  const largestDirectGap = Math.max(directHead, directTail);
  const [head, tail] = Number.isFinite(largestDirectGap)
    ? [directHead / largestDirectGap, directTail / largestDirectGap]
    : [safeGap(directHead, a, b), safeGap(directTail, b, c)];
  const unitDeviator = unit([2 * head + tail, tail - head, -(head + 2 * tail)]);
  if (b === c) return {state: 'ready', deviatorClass: 'linear-degenerate', mode: 1, unitDeviator};
  if (a === b) return {state: 'ready', deviatorClass: 'planar-degenerate', mode: -1, unitDeviator};
  if (head === tail) return {state: 'ready', deviatorClass: 'neutral', mode: 0, unitDeviator};
  const modeMagnitude = Math.max(Number.MIN_VALUE, Math.min(1 - Number.EPSILON,
    Math.abs(3 * Math.sqrt(6) * unitDeviator[0] * unitDeviator[1] * unitDeviator[2])));
  const linear = head > tail;
  return {state: 'ready', deviatorClass: linear ? 'linear-nondegenerate' : 'planar-nondegenerate',
    mode: linear ? modeMagnitude : -modeMagnitude, unitDeviator};
}

function validatedBasis(value: Basis | undefined): Basis {
  const basis = value ?? IDENTITY;
  if (!Array.isArray(basis) || basis.length !== 3) throw new Error('eigenbasis must have three axes');
  const axes = basis.map(axis => finiteTuple(axis, 3, 'eigenbasis axis') as unknown as Vec3) as unknown as Basis;
  for (const [i, axis] of axes.entries()) {
    for (let j = i; j < axes.length; j++) {
      if (Math.abs(dot(axis, axes[j]!) - Number(i === j)) > 1e-6) throw new Error('eigenbasis must be orthonormal');
    }
  }
  return axes;
}

function readOptions(options: Omit<EigenvalueManifoldOptions, 'scale'> & {scale?: number},
  state: TensorMode, family: GlyphFamily, basis: Basis, display?: EigenvalueManifoldDisplay): RenderOptions {
  const frame = finiteTuple(options.frame, 2, 'frame') as unknown as Pair;
  if (frame.some(value => !Number.isInteger(value) || value < 1 || value > 1024)) {
    throw new Error('frame dimensions must be integer pixels from 1 through 1024');
  }
  const center = finiteTuple(options.center, 2, 'center') as unknown as Pair;
  center.forEach(value => bounded(value, -4096, 4096, 'center'));
  const scale = bounded(options.scale ?? 1, .001, 4096, 'render scale');
  const camera = finiteTuple(options.camera, 3, 'camera').map(value => value % 360) as unknown as Vec3;
  const direction = finiteTuple(options.light ?? [-.5, .65, 1.4], 3, 'light') as unknown as Vec3;
  if (Math.hypot(...direction) < 1e-8 || Math.hypot(...direction) > 1e6) throw new Error('light direction must be nonzero and bounded');
  const ss = options.supersampling ?? 2;
  if (ss !== 1 && ss !== 2) throw new Error('supersampling must be 1 or 2');
  let clipRect: Bounds | null = null;
  if (display?.clipRect) {
    clipRect = finiteTuple(display.clipRect, 4, 'clip rectangle') as unknown as Bounds;
    const [left, top, right, bottom] = clipRect;
    if (!(0 <= left && left < right && right <= frame[0] && 0 <= top && top < bottom && bottom <= frame[1])) {
      throw new Error('clip rectangle must stay inside the fixed frame');
    }
  }
  const supplied = options.material;
  const cls = state.deviatorClass;
  const defaultBody = family === 'comparison-superquadric' ? '#a0a0a0'
    : cls?.startsWith('linear') ? '#35ab35' : cls?.startsWith('planar') ? '#bb3131' : '#9c9c9c';
  const material = {
    body: color(supplied?.body ?? defaultBody), majorBand: color(supplied?.majorBand ?? '#12df16'),
    minorBand: color(supplied?.minorBand ?? '#ef1717'),
    ambient: bounded(supplied?.ambient ?? .38, 0, 2, 'ambient light'),
    diffuse: bounded(supplied?.diffuse ?? .78, 0, 2, 'diffuse light'),
    specular: bounded(supplied?.specular ?? .15, 0, 2, 'specular light'),
    shininess: bounded(supplied?.shininess ?? 20, 1, 256, 'shininess'),
  };
  const bandFractions = {
    major: bounded(display?.bandFractions?.major ?? .16, 0, .75, 'major band half-width fraction'),
    minor: bounded(display?.bandFractions?.minor ?? .16, 0, .75, 'minor band half-width fraction'),
  };
  if (display?.normalLighting !== undefined && family !== 'comparison-superquadric') {
    throw new Error('normal lighting is supported for monochrome comparison surfaces');
  }
  const normalLighting = manifoldNormalLighting(display?.normalLighting);
  const printSamplingSigma = bounded(display?.normalLighting?.printSamplingSigma ?? 0, 0, 1, 'print sampling sigma');
  const background = color(options.background ?? '#ffffff');
  let printGrid: ManifoldPrintGrid | undefined;
  if (display?.normalLighting?.printGrid !== undefined) {
    const grid = display.normalLighting.printGrid;
    const nativeFrame = finiteTuple(grid?.frame, 2, 'native print grid frame') as unknown as Pair;
    const pitch = finiteTuple(grid?.pitch, 2, 'native print grid pitch') as unknown as Pair;
    const origin = finiteTuple(grid?.origin, 2, 'native print grid origin') as unknown as Pair;
    if (clipRect || printSamplingSigma || !background.every(value => value === 255) ||
        nativeFrame.some((size, axis) => !Number.isInteger(size) || size < 3 || size > 512 ||
          pitch[axis]! < 1 || pitch[axis]! > 8 || origin[axis]! + pitch[axis]! / 2 >= .5 ||
          origin[axis]! + (size - .5) * pitch[axis]! <= frame[axis]! - .5)) {
      throw new Error('native print grid must cover the unclipped white comparison frame');
    }
    printGrid = {frame: nativeFrame, pitch, origin};
  }
  return {frame, center, scale, camera, basis, light: unit(direction), material, bandFractions,
    normalLighting, printSamplingSigma, printGrid, background, supersampling: ss, clipRect};
}

function scientificSource(record: EigenvalueManifoldSourceRecord): TensorMode {
  if (!Object.hasOwn(CLASS_DEFINITIONS, record.deviatorClass)) throw new Error('unknown published deviator class');
  const provenanceFields = ['originalSortedTensorEigenvalues', 'originalDeviatorNorm', 'originalIsotropyIndex',
    'originalTrace', 'originalEigenbasis', 'originalTensorEntries', 'originalCamera', 'originalMaterialAndLights',
    'originalSuperquadricCoefficients'] as const;
  if (provenanceFields.some(field => record[field] != null)) {
    throw new Error('the original tensor and optical parameters remain unknown');
  }
  const definition = CLASS_DEFINITIONS[record.deviatorClass];
  const [low, high] = definition.interval ?? [null, null];
  if (record.mode !== definition.mode ||
    (definition.interval ? record.openModeInterval?.length !== 2 || record.openModeInterval[0] !== low ||
      record.openModeInterval[1] !== high : record.openModeInterval !== null) ||
    (definition.mode === null) !== (record.sortedUnitFrobeniusDeviatorEigenvalues === null)) {
    throw new Error('source science must match the published class or interval');
  }
  const unitDeviator = record.sortedUnitFrobeniusDeviatorEigenvalues === null ? null :
    finiteTuple(record.sortedUnitFrobeniusDeviatorEigenvalues, 3, 'published unit deviator') as unknown as Vec3;
  if (unitDeviator && (Math.abs(Math.hypot(...unitDeviator) - 1) > 1e-8 ||
      Math.abs(unitDeviator[0] + unitDeviator[1] + unitDeviator[2]) > 1e-8 ||
      tracelessTensorModes(unitDeviator).deviatorClass !== record.deviatorClass)) {
    throw new Error('published spectrum must be a sorted unit traceless deviator of the named class');
  }
  return {state: 'ready', mode: record.mode, unitDeviator, deviatorClass: record.deviatorClass};
}

function designFromMode(mode: number): {radii: Vec3; shapeExponents: Pair} {
  const t = Math.abs(mode);
  const roundBox = 4 * t * (1 - t);
  // Explicit continuous display interpolation for new tensors. The paper does not give one.
  const long = 1 + .34 * t, middle = .14 + .49 * t, short = 1 - .37 * t;
  const radii: Vec3 = mode >= 0 ? [long, middle, short] : [short, middle, long];
  return {radii, shapeExponents: [1 - .5 * roundBox, 1 - .46 * t - .32 * roundBox]};
}

function comparisonFromSpectrum(eigenvalues: Vec3 | null, sharpness: number) {
  const gamma = bounded(sharpness, 0, 16, 'comparison sharpness');
  if (eigenvalues === null || eigenvalues.every(value => value === 0)) return null;
  const [major, middle, minor] = eigenvalues;
  if (minor <= 0) throw new Error('comparison surfaces require positive eigenvalues');
  const [a, b, c] = [1, middle / major, minor / major];
  const trace = a + b + c;
  const linear = (a - b) / trace;
  const planar = 2 * (b - c) / trace;
  // Kindlmann comparison convention. The publication's exact coefficients are unknown.
  const exponent = (value: number) => Math.max(.001, (1 - value) ** gamma);
  return {radii: eigenvalues, bodyAxis: linear >= planar ? 'major' as const : 'minor' as const,
    shapeExponents: [exponent(Math.min(linear, planar)), exponent(Math.max(linear, planar))] as Pair};
}

export function eigenvalueManifoldGeometry(data: EigenvalueManifoldData): EigenvalueManifoldGeometry {
  if (data?.inputKind !== 'raw' && data?.inputKind !== 'source') throw new Error('invalid manifold input kind');
  const source = data.inputKind === 'source' ? data : null;
  const sourceEvidence = source?.sourceEvidence;
  if (sourceEvidence && (!/^[0-9a-f]{64}$/i.test(sourceEvidence.documentSha256) || !sourceEvidence.caseKey?.trim())) {
    throw new Error('source evidence requires a source document hash and case key');
  }
  const state = data.inputKind === 'raw' ? tracelessTensorModes(data.record.sortedEigenvalues) : scientificSource(data.record);
  const raw = data.inputKind === 'raw' ? data : null;
  const comparison = raw?.options.comparison !== undefined;
  const family = source ? source.display.family : comparison ? 'comparison-superquadric' : 'deviator';
  if (family !== 'deviator' && family !== 'comparison-superquadric') throw new Error('unknown source display family');
  const comparisonShape = raw && comparison
    ? comparisonFromSpectrum(raw.record.sortedEigenvalues, raw.options.comparison?.sharpness ?? Number.NaN) : null;
  const render = readOptions(raw?.options ?? source!.display, state, family,
    validatedBasis(raw?.record.eigenbasis), source?.display);
  const definition = state.deviatorClass ? CLASS_DEFINITIONS[state.deviatorClass] : null;
  const axis = source?.display.bodyAxis;
  if (axis !== undefined && (!Object.hasOwn(AXES, axis) || (family === 'deviator' && axis !== definition?.axis))) {
    throw new Error('body axis disagrees with the published glyph class');
  }
  const observed = source?.display;
  const shape = observed ? {
    radii: finiteTuple(observed.radii, 3, 'display radii') as unknown as Vec3,
    shapeExponents: finiteTuple(observed.shapeExponents, 2, 'display exponents') as unknown as Pair,
  } : comparison ? comparisonShape : state.mode !== null ? designFromMode(state.mode) : null;
  shape?.radii.forEach(radius => bounded(radius * render.scale, .001, 8192, 'projected radius'));
  shape?.shapeExponents.forEach(value => bounded(value, comparison ? .001 : .22, 1, 'shape exponent'));
  return {...state, inputKind: data.inputKind, family, modeEvidence: source ? state.mode === null ? 'class-interval' : 'published' :
    state.mode === null ? 'unavailable' : 'computed',
    openModeInterval: source?.record.openModeInterval ? [...source.record.openModeInterval] : null,
    viewBox: [0, 0, ...render.frame], bodyAxis: axis ?? comparisonShape?.bodyAxis ?? (comparison ? null : definition?.axis ?? null),
    bandAxes: family === 'deviator' ? [...(definition?.bands ?? [])] : [], radii: shape?.radii ?? null,
    shapeExponents: shape?.shapeExponents ?? null, sourceEvidence: sourceEvidence ? {...sourceEvidence} : null, render};
}

function rotationBasis(basis: Basis, camera: Vec3): Basis {
  const rotate = tensorCamera(...camera);
  return [rotate(basis[0]), rotate(basis[1]), rotate(basis[2])];
}

function surfaceMesh(shape: EigenvalueManifoldGeometry, cameraBasis: Basis, ss: number) {
  const {render: {light, center, scale, normalLighting}} = shape;
  const radii = shape.radii!;
  const axis = AXES[shape.bodyAxis!];
  const along = [axis, (axis + 1) % 3, (axis + 2) % 3] as const;
  const [alpha, beta] = shape.shapeExponents!;
  const cameraSpace = (p: Vec3) => componentMap(i =>
    p[0] * cameraBasis[along[0]]![i] + p[1] * cameraBasis[along[1]]![i] + p[2] * cameraBasis[along[2]]![i]);
  const scaled = (p: Vec3) => cameraSpace(componentMap(i => p[i] * radii[along[i]]!));
  const powerDerivative = (value: number, exponent: number) => Math.sign(value) * Math.abs(value) ** (exponent - 1);
  const normal = ([axial, x, y]: Vec3) => {
    const azimuth = Math.abs(x) ** (2 / alpha) + Math.abs(y) ** (2 / alpha);
    const radial = azimuth ? azimuth ** (alpha / beta - 1) : 0;
    const local: Vec3 = [powerDerivative(axial, 2 / beta), radial * powerDerivative(x, 2 / alpha),
      radial * powerDerivative(y, 2 / alpha)];
    return unit(cameraSpace(componentMap(i => local[i] / radii[along[i]]!)));
  };
  const vertices: RasterVertex[] = [];
  const triangles: number[][] = [];
  const levels = ss === 4 ? 72 : 36, columns = ss === 4 ? 128 : 64;
  for (let ring = 0; ring <= levels; ring++) for (let col = 0; col < columns; col++) {
    const p = superellipsoidPoint(alpha, beta, (ring / levels - .5) * Math.PI, col / columns * 2 * Math.PI);
    const [x, y, z] = scaled(p);
    const surfaceNormal = normal(p);
    const brightness = normalLighting ? normalLighting(surfaceNormal)
      : Math.max(0, Math.min(1, dot(surfaceNormal, light)));
    vertices.push([(center[0] + x * scale) * ss, (center[1] - y * scale) * ss, z, brightness]);
    if (ring === levels) continue;
    const index = ring * columns + col, next = ring * columns + (col + 1) % columns;
    triangles.push([index, next, index + columns], [next, next + columns, index + columns]);
  }
  return {vertices, triangles};
}

export function eigenvalueManifoldPixels(data: EigenvalueManifoldData, showBands = true): EigenvalueManifoldPixels {
  const {render, ...geometry} = eigenvalueManifoldGeometry(data);
  const grid = render.printGrid;
  if (grid) {
    const [width, height] = render.frame;
    const native = renderManifoldRaster({...geometry, render: {...render,
      frame: grid.frame, supersampling: 4,
      center: [(render.center[0] - grid.origin[0]) / grid.pitch[0], (render.center[1] - grid.origin[1]) / grid.pitch[1]],
      scale: render.scale / ((grid.pitch[0] + grid.pitch[1]) / 2),
    }}, false);
    const pixels = sampleManifoldPrintGrid(native.pixels, grid, width, height);
    let inkPixels = 0;
    for (let i = 0; i < pixels.length; i += 4) if (pixels[i]! < 255) inkPixels++;
    return {...geometry, width, height, pixels, clipped: false, inkPixels, majorBandPixels: 0, minorBandPixels: 0};
  }
  return renderManifoldRaster({...geometry, render}, showBands);
}

function renderManifoldRaster({render, ...geometry}: EigenvalueManifoldGeometry, showBands: boolean): EigenvalueManifoldPixels {
  const {frame: [width, height], basis, center, scale, camera, material, clipRect, background} = render;
  const pixels = new Uint8ClampedArray(width * height * 4);
  let inkPixels = 0, majorBandPixels = 0, minorBandPixels = 0;
  const output = (): EigenvalueManifoldPixels => ({...geometry, width, height, pixels, clipped: clipRect !== null,
    inkPixels, majorBandPixels, minorBandPixels});
  if (!geometry.radii) {
    for (let offset = 0; offset < pixels.length; offset += 4) pixels.set([...background, 255], offset);
    return output();
  }
  const ss = render.supersampling, perPixel = ss * ss, rasterWidth = width * ss;
  const cameraBasis = rotationBasis(basis, camera);
  const mesh = surfaceMesh({...geometry, render}, cameraBasis, ss);
  const {depth, brightness} = frontSurface(mesh.vertices, mesh.triangles, rasterWidth, height * ss);
  const [left, top, right, bottom] = clipRect ?? [0, 0, width, height];
  const bands = showBands ? geometry.bandAxes.filter(axis => render.bandFractions[axis] > 0) : [];
  const {radii} = geometry;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const sum = background.map(channel => channel * perPixel);
    let ink = false, major = false, minor = false;
    for (let sy = 0; sy < ss; sy++) for (let sx = 0; sx < ss; sx++) {
      const ix = x + (sx + .5) / ss, iy = y + (sy + .5) / ss;
      const index = (y * ss + sy) * rasterWidth + x * ss + sx;
      if (ix < left || ix >= right || iy < top || iy >= bottom || !Number.isFinite(depth[index])) continue;
      const position: Vec3 = [(ix - center[0]) / scale, (center[1] - iy) / scale, depth[index]!];
      const band = bands.find(axis => Math.abs(dot(position, cameraBasis[AXES[axis]])) <
        render.bandFractions[axis] * radii[AXES[axis]]);
      const rgb = band === 'major' ? material.majorBand : band === 'minor' ? material.minorBand : material.body;
      const response = brightness[index]!;
      const intensity = material.ambient + material.diffuse * response;
      const shine = render.normalLighting ? 0 : 255 * material.specular * response ** material.shininess;
      for (let channel = 0; channel < 3; channel++) {
        const tone = render.normalLighting ? Math.max(0, response) : rgb[channel]! * intensity + shine;
        sum[channel]! += Math.min(255, tone) - background[channel]!;
      }
      ink = true;
      major ||= band === 'major';
      minor ||= band === 'minor';
    }
    if (ink) inkPixels++;
    if (major) majorBandPixels++;
    if (minor) minorBandPixels++;
    pixels.set([sum[0]! / perPixel, sum[1]! / perPixel, sum[2]! / perPixel, 255], (y * width + x) * 4);
  }
  if (render.printSamplingSigma > 0) softenManifoldPublication(pixels, width, height, render.printSamplingSigma, background);
  return output();
}

export function eigenvalueManifoldFromRecord(record: EigenvalueManifoldRecord,
  options: EigenvalueManifoldOptions): RawInput {
  const input: RawInput = {inputKind: 'raw', record: {
    id: record.id, sortedEigenvalues: record.sortedEigenvalues === null ? null : [...record.sortedEigenvalues],
    eigenbasis: record.eigenbasis && validatedBasis(record.eigenbasis),
  }, options: {...options, frame: [...options.frame], center: [...options.center], camera: [...options.camera],
    light: options.light && [...options.light], material: options.material && {...options.material},
    comparison: options.comparison && {...options.comparison}}};
  eigenvalueManifoldGeometry(input);
  return input;
}
