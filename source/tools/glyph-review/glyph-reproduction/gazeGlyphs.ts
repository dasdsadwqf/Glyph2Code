export interface EyeFlowerData {
  frame: [number, number];
  center: [number, number];
  radius: number;
  thumbnailRadius: number;
  rotation: number;
  threshold: number;
  confidence: number[];
  colors: string[];
  thumbnail: string;
  backdrop: string;
  outline: string;
  innerMode?: 'scaled' | 'clipped';
}

export interface CapabilityRatingData {
  frame: [number, number];
  start: [number, number];
  pitch: number;
  radius: number;
  background: string;
  value: number;
  aspect: string;
  method: string;
  positions?: [number, number][];
}

function leaf(radius: number) {
  return `M0,0 Q${radius / 2},${-radius / 2} ${radius},0 Q${radius / 2},${radius / 2} 0,0 Z`;
}

function clippedLeaf(radius: number, extent: number) {
  const t = Math.max(0, Math.min(1, extent / radius));
  const x = radius * t;
  const y = radius * t * (1 - t);
  return `M0,0 Q${x / 2},${-x / 2} ${x},${-y} L${x},${y} Q${x / 2},${x / 2} 0,0 Z`;
}

const unit = (n: number) => Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0;

export function eyeFlowerPetals(data: EyeFlowerData) {
  const backgroundPath = leaf(data.radius);
  return data.confidence.map((confidence, i) => {
    const value = unit(confidence);
    const radius = data.thumbnailRadius + (data.radius - data.thumbnailRadius) * value;
    return {
      index: i, rotation: data.rotation + i * 360 / data.confidence.length,
      outerPath: backgroundPath, innerPath: data.innerMode === 'clipped' ? clippedLeaf(data.radius, radius) : leaf(radius),
      color: data.colors[i], visible: value >= data.threshold,
    };
  });
}

export function capabilityDots(data: CapabilityRatingData) {
  const level = Math.max(0, Math.min(3, Math.round(data.value)));
  return Array.from({ length: 3 }, (_, i) => ({
    x: data.positions?.[i]?.[0] ?? data.start[0] + data.pitch * i,
    y: data.positions?.[i]?.[1] ?? data.start[1], filled: i < level,
  }));
}
