export interface ProceduralUncertaintyData {
  value: number;
  uncertainty: number;
  seed: number;
}

const side = 128;
const pixelsPerUnit = 4;
const center = (side-1)/2;
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

export function proceduralEncoding(input: number) {
  const value = clamp(Number.isFinite(input) ? input : 0, 0, 1);
  const chroma = 280*value/60;
  const rgb = [5, 3, 1].map(offset => {
    const turn = (offset+chroma)%6;
    return Math.round(255*(1-Math.max(0, Math.min(turn, 4-turn, 1))));
  });
  return { radius: 8*value, rgb };
}

function blurDisk(disk: Float32Array, deviation: number) {
  if (deviation < .2) return disk;
  const radius = Math.ceil(4*deviation);
  const kernel = Array.from({ length: radius+1 }, (_, i) => Math.exp(-.5*(i/deviation)**2));
  const total = kernel[0]+2*kernel.slice(1).reduce((sum, value) => sum+value, 0);
  const horizontal = new Float32Array(disk.length);
  const blurred = new Float32Array(disk.length);
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const i = y*side+x;
      let weight = disk[i]*kernel[0];
      for (let j = 1; j <= radius; j++) {
        if (x-j >= 0) weight += disk[i-j]*kernel[j];
        if (x+j < side) weight += disk[i+j]*kernel[j];
      }
      horizontal[i] = weight/total;
    }
  }
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const i = y*side+x;
      let weight = horizontal[i]*kernel[0];
      for (let j = 1; j <= radius; j++) {
        if (y-j >= 0) weight += horizontal[i-j*side]*kernel[j];
        if (y+j < side) weight += horizontal[i+j*side]*kernel[j];
      }
      blurred[i] = weight/total;
    }
  }
  return blurred;
}

function noiseAt(x: number, y: number, seed: number) {
  const index = Math.imul(x, 73856093)^Math.imul(y, 19349663)^Math.imul(seed, 83492791);
  return ((Math.imul(index^(index>>>16), 1597334677)>>>0)/4294967296)*2-1;
}

export function rasterizeUncertainty(data: ProceduralUncertaintyData) {
  const { radius, rgb } = proceduralEncoding(data.value);
  const deviation = clamp(Number.isFinite(data.uncertainty) ? data.uncertainty : 0, 0, 3);
  const disk = new Float32Array(side*side);
  if (radius > 0) {
    for (let y = 0; y < side; y++) {
      for (let x = 0; x < side; x++) {
        disk[y*side+x] = clamp(radius*pixelsPerUnit+.5-Math.hypot(x-center,y-center), 0, 1);
      }
    }
  }
  const coverage = blurDisk(disk, deviation*pixelsPerUnit);
  let blurredMass = 0;
  let texturedMass = 0;
  const amplitude = Math.min(1, deviation*.8);
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const i = y*side+x;
      const density = coverage[i];
      const noise = noiseAt(Math.floor(x/pixelsPerUnit), Math.floor(y/pixelsPerUnit), data.seed);
      blurredMass += density;
      coverage[i] = density+amplitude*density*(1-density)*noise;
      texturedMass += coverage[i];
    }
  }
  const normalize = texturedMass ? blurredMass/texturedMass : 1;
  const rgba = new Uint8ClampedArray(side*side*4);
  for (let i = 0; i < coverage.length; i++) {
    coverage[i] = Math.min(1, coverage[i]*normalize);
    for (let channel = 0; channel < rgb.length; channel++) rgba[4*i+channel] = rgb[channel]*coverage[i];
    rgba[4*i+3] = 255;
  }
  return { side, rgba, coverage };
}
