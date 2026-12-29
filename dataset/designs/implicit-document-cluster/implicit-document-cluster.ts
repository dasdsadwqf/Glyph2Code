type Vec2 = readonly [number, number];
type Vec3 = readonly [number, number, number];

export interface ClusterFieldSource {
  center3d: Vec3;
  supportRadius: number;
  weight: number;
}

type ClusterRecord = {
  sources: readonly ClusterFieldSource[];
  isoLevel: number;
  view: {
    azimuth: number;
    elevation: number;
    center: Vec2;
    pixelsPerUnit: number;
    light: Vec3;
    material: Vec3;
  };
} & ({ kernel: 'compact-quartic' } | { kernel: 'blanc-schlick'; hardness: number });

interface ProjectedSurfaceLighting {
  /** Inclination from the camera axis and azimuth in the image plane, in radians. */
  diffuseAxis: Vec2;
  halfAxis: Vec2;
  shininess: number;
  ambientRgb: Vec3;
  diffuseRgb: Vec3;
  specularRgb: Vec3;
}

interface ClusterDisplay {
  center: Vec2;
  radii: Vec2;
  rgbCoefficients: readonly Vec3[];
  logRadiusHarmonics?: readonly number[];
  rimFloorRgbHarmonics?: readonly Vec3[];
  /** Reflectance of the published projection, independent of the original 3D field. */
  surfaceLighting?: ProjectedSurfaceLighting;
  /** Near-object boundary y in review pixels, as a quadratic in x normalized to [-1,1]. */
  foregroundOcclusion?: Vec3;
}

export type ClusterFieldInput = { frame: Vec2 } & (
  { inputKind: 'record'; record: ClusterRecord } |
  { inputKind: 'display-proxy'; record: null; scale: 1 | 2 | 3 | 4; display: ClusterDisplay }
);

export interface ClusterFieldPixels {
  width: number;
  height: number;
  pixels: Uint8ClampedArray;
  inputKind: ClusterFieldInput['inputKind'];
  inkPixels: number;
  state: 'ready' | 'empty';
}

const bounded = (n: number, min: number, max: number) => Number.isFinite(n) && n >= min && n <= max;
const vector = (v: readonly number[], n: number, min: number, max: number) =>
  Array.isArray(v) && v.length === n && v.every(component => bounded(component, min, max));

function compactQuartic(q: number) {
  const falloff = 1 - q;
  return falloff > 0 ? falloff * falloff : 0;
}

export function compactQuarticPotential(sources: readonly ClusterFieldSource[], point: Vec3) {
  return sources.reduce((field, { center3d: [x, y, z], supportRadius, weight }) =>
    field + weight * compactQuartic(((point[0] - x) ** 2 + (point[1] - y) ** 2 + (point[2] - z) ** 2)
      / (supportRadius * supportRadius)), 0);
}

// Blanc and Schlick (1995), Eq. 13. q is squared distance divided by squared support.
// The denominators below are factored to stay positive within their branches.
export function blancSchlickPotential(q: number, hardness: number) {
  if (q >= 1) return 0;
  if (q < .25) {
    const denominator = hardness * (1 - 4 * q) + 4.5 * q;
    return 1 - 9 * q * q / denominator;
  }
  const denominator = hardness * (4 * q - 1) + .75 + 1.5 * q;
  return (1 - q) ** 2 / denominator;
}

type FieldProfile = {
  potential: (q: number) => number;
  normalWeight: (q: number) => number;
};

function fieldProfile(record: ClusterRecord): FieldProfile {
  if (record.kernel === 'compact-quartic') {
    return { potential: compactQuartic, normalWeight: q => Math.max(0, 1 - q) };
  }
  const p = record.hardness;
  // Half the negative derivative with respect to q. The common factor is
  // removed when the summed gradient is normalized for shading.
  return {
    potential: q => blancSchlickPotential(q, p),
    normalWeight: q => {
      if (q >= 1) return 0;
      if (q < .25) {
        const denominator = p * (1 - 4 * q) + 4.5 * q;
        return 4.5 * q * (denominator + p) / (denominator * denominator);
      }
      const denominator = p * (4 * q - 1) + .75 + 1.5 * q;
      return (1 - q) * (2 * denominator + (1.5 + 4 * p) * (1 - q))
        / (2 * denominator * denominator);
    },
  };
}

function validateDisplay(display: ClusterDisplay) {
  if (!display || !vector(display.center, 2, -1024, 1024) || !vector(display.radii, 2, .1, 1024) ||
      !Array.isArray(display.rgbCoefficients) || display.rgbCoefficients.length !== 9 ||
      !display.rgbCoefficients.every(row => vector(row, 3, -10000, 10000))) {
    throw new RangeError('Source requires a valid ellipse and nine RGB coefficients');
  }
  const {logRadiusHarmonics, rimFloorRgbHarmonics} = display;
  if (logRadiusHarmonics !== undefined && (!vector(logRadiusHarmonics, 9, -.25, .25) ||
      logRadiusHarmonics.reduce((total, value) => total + Math.abs(value), 0) > .25)) {
    throw new RangeError('Projected outline needs nine valid harmonic coefficients');
  }
  if (rimFloorRgbHarmonics !== undefined && (!logRadiusHarmonics ||
      !Array.isArray(rimFloorRgbHarmonics) || rimFloorRgbHarmonics.length !== 5 ||
      !rimFloorRgbHarmonics.every(row => vector(row, 3, -255, 255)))) {
    throw new RangeError('Projected shadows require five valid RGB direction coefficients');
  }
  if (display.foregroundOcclusion !== undefined && !vector(display.foregroundOcclusion, 3, -1024, 1024)) {
    throw new RangeError('Foreground occlusion needs three finite boundary coefficients');
  }
  const lighting = display.surfaceLighting;
  if (lighting !== undefined && (!lighting || !validLightingAxis(lighting.diffuseAxis) ||
      !validLightingAxis(lighting.halfAxis) || !bounded(lighting.shininess, 1.25, 64) ||
      ![lighting.ambientRgb, lighting.diffuseRgb, lighting.specularRgb].every(rgb => vector(rgb, 3, 0, 500)))) {
    throw new RangeError('Projected reflections require valid direction, exponent and RGB intensity');
  }
}

function validLightingAxis(axis: Vec2) {
  return vector(axis, 2, -2 * Math.PI, 2 * Math.PI) && bounded(axis[0], 0, Math.PI / 2);
}

function spatialLightingAxis([inclination, azimuth]: Vec2): Vec3 {
  const spread = Math.sin(inclination);
  return [spread * Math.cos(azimuth), spread * Math.sin(azimuth), Math.cos(inclination)];
}

function projectedRadius(theta: number, coefficients: readonly number[]) {
  let logRadius = coefficients[0];
  let slope = 0;
  for (let order = 1; order <= 4; order++) {
    const sine = Math.sin(order * theta), cosine = Math.cos(order * theta);
    const a = coefficients[2 * order - 1], b = coefficients[2 * order];
    logRadius += a * cosine + b * sine;
    slope += order * (-a * sine + b * cosine);
  }
  return {radius: Math.exp(logRadius), slope};
}

function paintDisplay(image: ClusterFieldPixels, scale: number, display: ClusterDisplay) {
  validateDisplay(display);
  const { width, height, pixels } = image;
  const [cx, cy] = display.center.map(value => value * scale);
  const [rx, ry] = display.radii.map(value => value * scale);
  const lighting = display.surfaceLighting;
  const light = lighting && spatialLightingAxis(lighting.diffuseAxis);
  const half = lighting && spatialLightingAxis(lighting.halfAxis);
  const occlusion = display.foregroundOcclusion;
  const yLimits = occlusion && Array.from({length:width}, (_, px) => {
    const x = 2 * (px + .5) / width - 1;
    const [constant, linear, quadratic] = occlusion;
    return scale * (constant + x * (linear + x * quadratic));
  });
  for (let py = 0; py < height; py++) {
    const planeY = (py + .5 - cy) / ry;
    for (let px = 0; px < width; px++) {
      const planeX = (px + .5 - cx) / rx;
      const theta = display.logRadiusHarmonics ? Math.atan2(planeY, planeX) : 0;
      const arc = display.logRadiusHarmonics ? projectedRadius(theta, display.logRadiusHarmonics) : null;
      const x = arc ? planeX / arc.radius : planeX;
      const y = arc ? planeY / arc.radius : planeY;
      const rr = x * x + y * y;
      const gradient = arc
        ? Math.hypot((x + arc.slope * y) / (arc.radius * rx), (y - arc.slope * x) / (arc.radius * ry))
        : Math.hypot(x / rx, y / ry);
      const outlineCoverage = gradient > 0 ? Math.min(1, Math.max(0, .5 + (1 - rr) / (2 * gradient))) : 1;
      const coverage = yLimits ? Math.min(outlineCoverage, Math.max(0, py + 1 - yLimits[px])) : outlineCoverage;
      if (coverage <= 0) continue;
      const z = Math.sqrt(Math.max(0, 1 - rr));
      const diffuse = light ? Math.max(0, x * light[0] + y * light[1] + z * light[2]) : 0;
      const specular = lighting && half
        ? Math.pow(Math.max(0, x * half[0] + y * half[1] + z * half[2]), lighting.shininess) : 0;
      const basis = lighting ? [] : [1, x, y, z, x * x, y * y, x * y, x * z, y * z];
      const offset = 4 * (py * width + px);
      const rim = display.rimFloorRgbHarmonics;
      const direction = rim ? [1, Math.cos(theta), Math.sin(theta), Math.cos(2 * theta), Math.sin(2 * theta)] : null;
      for (let channel = 0; channel < 3; channel++) {
        const intensity = lighting
          ? lighting.ambientRgb[channel] + diffuse * lighting.diffuseRgb[channel] + specular * lighting.specularRgb[channel]
          : basis.reduce((sum, value, i) => sum + value * display.rgbCoefficients[i][channel], 0);
        const lowerBound = direction && rim
          ? direction.reduce((sum, value, i) => sum + value * rim[i][channel], 0) : 0;
        pixels[offset + channel] = Math.min(255, Math.max(0, intensity, lowerBound)) * coverage;
      }
      image.inkPixels++;
    }
  }
}

function validateRecord(record: ClusterRecord) {
  if (!record || !['compact-quartic', 'blanc-schlick'].includes(record.kernel) || !Array.isArray(record.sources) ||
      record.sources.length < 1 || record.sources.length > 32) {
    throw new RangeError('Provide 1–32 field sources and a supported finite field function');
  }
  if (record.kernel === 'blanc-schlick' && !bounded(record.hardness, 1e-5, 1e4)) {
    throw new RangeError('Blanc–Schlick hardness must lie in 0.00001–10000');
  }
  if (!bounded(record.isoLevel, 1e-5, 1024)) throw new RangeError('Isosurface threshold must be a valid positive number');
  for (const source of record.sources) {
    if (!source || !vector(source.center3d, 3, -64, 64) || !bounded(source.supportRadius, .02, 32) ||
        !bounded(source.weight, 0, 32)) {
      throw new RangeError('Field source position, support radius or weight out of range');
    }
  }
  const { view } = record;
  if (!view || !bounded(view.azimuth, -360, 360) || !bounded(view.elevation, -90, 90) ||
      !vector(view.center, 2, -1024, 1024) || !bounded(view.pixelsPerUnit, .025, 256) ||
      !vector(view.light, 3, -16, 16) || Math.hypot(...view.light) === 0 || !vector(view.material, 3, 0, 255)) {
    throw new RangeError('Viewing angle, scale, lighting or material out of range');
  }
}

interface ProjectedSource { x: number; y: number; z: number; radiusSquared: number; weight: number }
interface RaySource extends ProjectedSource { dx: number; dy: number; planarSquared: number }

function projectedSources(record: ClusterRecord): ProjectedSource[] {
  const radians = Math.PI / 180;
  const sinA = Math.sin(record.view.azimuth * radians);
  const cosA = Math.cos(record.view.azimuth * radians);
  const sinE = Math.sin(record.view.elevation * radians);
  const cosE = Math.cos(record.view.elevation * radians);
  return record.sources.filter(s => s.weight > 0).map(({ center3d: [x, y, z], supportRadius, weight }) => {
    const tx = cosA * x + sinA * z;
    const tz = -sinA * x + cosA * z;
    return { x: tx, y: cosE * y + sinE * tz, z: -sinE * y + cosE * tz,
      radiusSquared: supportRadius * supportRadius, weight };
  });
}

function rayPotential(sources: readonly RaySource[], depth: number, potential: FieldProfile['potential']) {
  let field = 0;
  for (const source of sources) {
    const dz = depth - source.z;
    field += source.weight * potential((source.planarSquared + dz * dz) / source.radiusSquared);
  }
  return field;
}

function firstSurface(sources: readonly RaySource[], front: number, back: number, isoLevel: number,
                      potential: FieldProfile['potential']) {
  // Include each kernel's depth extremum even for tiny/high-level disconnected components.
  const positions = [front, back, ...sources.map(s => s.z)];
  const gridStep = (front - back) / 48;
  for (let i = 1; i < 48; i++) positions.push(front - i * gridStep);
  positions.sort((a, b) => b - a);
  let outside = positions[0];
  for (let i = 1; i < positions.length; i++) {
    let inside = positions[i];
    if (rayPotential(sources, inside, potential) < isoLevel) {
      outside = inside;
      continue;
    }
    for (let refinement = 0; refinement < 10; refinement++) {
      const midpoint = (outside + inside) / 2;
      if (rayPotential(sources, midpoint, potential) >= isoLevel) inside = midpoint;
      else outside = midpoint;
    }
    return (outside + inside) / 2;
  }
  return null;
}

function surfaceLight(sources: readonly RaySource[], depth: number, light: Vec3,
                      normalWeight: FieldProfile['normalWeight']) {
  let nx = 0;
  let ny = 0;
  let nz = 0;
  for (const source of sources) {
    const dz = depth - source.z;
    const slope = normalWeight((source.planarSquared + dz * dz) / source.radiusSquared);
    if (slope <= 0) continue;
    const weight = source.weight * slope / source.radiusSquared;
    nx += source.dx * weight;
    ny += source.dy * weight;
    nz += dz * weight;
  }
  const norm = Math.hypot(nx, ny, nz);
  return norm === 0 ? .28 : .28 + .72 * Math.max(0, (nx * light[0] + ny * light[1] + nz * light[2]) / norm);
}

function paintRecord(image: ClusterFieldPixels, record: ClusterRecord) {
  validateRecord(record);
  const { potential, normalWeight } = fieldProfile(record);
  const sources = projectedSources(record);
  if (sources.reduce((sum, source) => sum + source.weight, 0) < record.isoLevel) return;
  const { view, isoLevel } = record;
  const { center: [cx, cy], pixelsPerUnit: scale } = view;
  const length = Math.hypot(...view.light);
  const light: Vec3 = [view.light[0] / length, view.light[1] / length, view.light[2] / length];
  const ray: RaySource[] = [];
  for (let py = 0; py < image.height; py++) {
    const y = (cy - py - .5) / scale;
    for (let px = 0; px < image.width; px++) {
      const x = (px + .5 - cx) / scale;
      ray.length = 0;
      let front = -Infinity;
      let back = Infinity;
      let possible = 0;
      for (const source of sources) {
        const dx = x - source.x;
        const dy = y - source.y;
        const planarSquared = dx * dx + dy * dy;
        if (planarSquared >= source.radiusSquared) continue;
        const span = Math.sqrt(source.radiusSquared - planarSquared);
        front = Math.max(front, source.z + span);
        back = Math.min(back, source.z - span);
        possible += source.weight * potential(planarSquared / source.radiusSquared);
        ray.push({ ...source, dx, dy, planarSquared });
      }
      if (possible < isoLevel) continue;
      const hit = firstSurface(ray, front, back, isoLevel, potential);
      if (hit === null) continue;
      const brightness = surfaceLight(ray, hit, light, normalWeight);
      const offset = (py * image.width + px) * 4;
      for (let channel = 0; channel < 3; channel++) image.pixels[offset + channel] = view.material[channel] * brightness;
      image.inkPixels++;
    }
  }
}

export function implicitDocumentClusterPixels(input: ClusterFieldInput): ClusterFieldPixels {
  if (!input || !['record', 'display-proxy'].includes(input.inputKind) ||
      !vector(input.frame, 2, 1, 512) || input.frame.some(value => !Number.isInteger(value))) {
    throw new RangeError('Invalid canvas dimensions or input type');
  }
  const scale = input.inputKind === 'display-proxy' ? input.scale : 1;
  if (!Number.isInteger(scale) || scale < 1 || scale > 4) throw new RangeError('Source scale must be an integer in 1–4');
  const width = input.frame[0] * scale;
  const height = input.frame[1] * scale;
  if (width * height > (input.inputKind === 'record' ? 96_000 : 550_000)) throw new RangeError('Canvas exceeds maximum pixel budget');
  const image: ClusterFieldPixels = {
    width, height, pixels: new Uint8ClampedArray(4 * width * height),
    inputKind: input.inputKind, inkPixels: 0, state: 'empty',
  };
  for (let i = 3; i < image.pixels.length; i += 4) image.pixels[i] = 255;
  if (input.inputKind === 'display-proxy') {
    if (input.record !== null) throw new RangeError('Leave raw records empty for a fitted source display');
    paintDisplay(image, scale, input.display);
  } else {
    paintRecord(image, input.record);
  }
  if (image.inkPixels !== 0) image.state = 'ready';
  return image;
}
