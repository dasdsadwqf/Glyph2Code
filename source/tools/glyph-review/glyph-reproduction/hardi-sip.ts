export interface SipProjection {
  frame: [number, number];
  bands: { near: number[]; far: number[] }[];
  appearance?: { colors: [number,number,number][]; edgeFade:number; shade:number; highlight:number };
}

export interface HardiSipData extends SipProjection {
  angle: number;
  weights: [number, number];
  bValue: number;
  snr: number;
  representation?: string;
}

export interface FastHardiSipData extends SipProjection {
  figure:number;
  method:string;
  angle?:number;
  degree?:number;
}

// Mutually exclusive appearance of the five visible inclusion-probability bands.
const palette = [
  [202, 202, 202], [119, 119, 119], [89, 126, 101], [67, 102, 150], [227, 232, 70],
];

export function renderSip(projection: SipProjection, scales: readonly number[] = [], resolution = 192) {
  const [radiusX, radiusY] = projection.frame;
  const unit = 2 * Math.max(radiusX, radiusY) / resolution;
  const width = Math.ceil(2 * radiusX / unit);
  const height = Math.ceil(2 * radiusY / unit);
  const layers = new Uint8Array(width * height);
  const rgba = new Uint8ClampedArray(layers.length * 4);
  const samples = projection.bands[0].far.length;
  const appearance = projection.appearance;
  const stretch = projection.bands.map((_, i) => Number.isFinite(scales[i]) ? Math.max(0, scales[i]) / 255 : 1 / 255);
  const at = (radii: number[], i: number, next: number, fraction: number) =>
    radii[i] * (1 - fraction) + radii[next] * fraction;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = (x + .5 - width / 2) * unit;
      const dy = (y + .5 - height / 2) * unit;
      const phase = (Math.atan2(dy, dx) / (2 * Math.PI) + 1) % 1 * samples;
      const i = Math.floor(phase);
      const next = (i + 1) % samples;
      const radius = Math.hypot(dx, dy);
      let margin = 0;
      let layer = 0;
      for (const [bandIndex, band] of projection.bands.entries()) {
        const near = at(band.near, i, next, phase - i) * stretch[bandIndex];
        const far = at(band.far, i, next, phase - i) * stretch[bandIndex];
        if (far <= near || radius < near || radius > far) break;
        margin = Math.min(far - radius, near > unit ? radius - near : Infinity);
        layer = bandIndex + 1;
      }
      if (!layer) continue;
      const pixel = y * width + x;
      layers[pixel] = layer;
      const depth = Math.min(1,margin/(8*unit));
      const shade = appearance ? 1-appearance.shade*(1-depth) : .76+.24*depth;
      // Use the projected core's thickness for a soft highlight. The PDF's
      // original 3D normals and material are unavailable.
      const highlight = layer === 5 ? (appearance?.highlight ?? .83) * Math.min(1, margin / (resolution * unit * .18)) ** 1.45 : 0;
      const color = appearance?.colors[layer-1] ?? palette[layer-1];
      for (let channel = 0; channel < 3; channel++) {
        rgba[4 * pixel + channel] = color[channel] * shade * (1 - highlight) + 250 * highlight;
      }
      rgba[4 * pixel + 3] = appearance?.edgeFade && layer===1 ?
        255*Math.min(1,Math.max(0,margin)/(appearance.edgeFade*resolution*unit)) : 255;
    }
  }
  return { width, height, rgba, layers };
}
