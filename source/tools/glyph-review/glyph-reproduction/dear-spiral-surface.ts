import style from './dear-spiral-style.json' with { type: 'json' };
import { spiralHalfWidth, spiralPaths, spiralRadiusAt, type DearSpiral } from './dear-spiral.ts';

type RGB = readonly [number, number, number];
export type SpiralMood = 'negative' | 'neutral' | 'positive';
export type RibbonMaterial = {
  powers: number[][];
  intercept: RGB;
  coefficients: number[][];
};

export function recolorSpiral(blue: RGB, mood: SpiralMood): RGB {
  if (mood === 'negative') return blue;
  const low = Math.min(...blue);
  const high = Math.max(...blue);
  const range = high - low;
  if (mood === 'positive') return [high, low + range * (127 / 255), low];
  if (mood === 'neutral') return [low + range * (101 / 126), low, high];
  throw new RangeError('Unknown Dear Pictograph mood');
}

function sampleRibbon(data: DearSpiral) {
  const theta = data.rotation * Math.PI / 180;
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  const rotate = (x: number, y: number) =>
    [(x * cos - y * sin) * data.scale[0], (x * sin + y * cos) * data.scale[1]] as const;
  const turns = Math.max(.25, Math.min(5, Number(data.turns) || .25));
  const spine = Array.from({ length: style.samples }, (_, index) => {
    const t = index / (style.samples - 1);
    const radius = data.radialScale * spiralRadiusAt(t);
    const angle = style.start + 2 * Math.PI * turns * t;
    return [radius * Math.cos(angle), radius * Math.sin(angle)] as const;
  });
  return spine.map(([x, y], index) => {
    const earlier = spine[Math.max(0, index - 1)]!;
    const later = spine[Math.min(spine.length - 1, index + 1)]!;
    const dx = later[0] - earlier[0];
    const dy = later[1] - earlier[1];
    const t = index / (spine.length - 1);
    const halfWidth = data.thickness * spiralHalfWidth(t);
    const scale = halfWidth / Math.hypot(dx, dy);
    const [ox, oy] = rotate(-dy * scale, dx * scale);
    const [px, py] = rotate(x, y);
    const offsetSquared = ox ** 2 + oy ** 2;
    const length = Math.sqrt(offsetSquared);
    return { x: px + data.center[0], y: py + data.center[1], ox, oy, offsetSquared,
             nx: ox / length, ny: oy / length, t };
  });
}

function blueAt(material: RibbonMaterial, nx: number, ny: number, cross: number, t: number): RGB {
  const basis = [nx, ny, cross, Math.abs(cross), t];
  const terms = material.powers.map((row) => row.reduce((product, power, i) => product * basis[i]! ** power, 1));
  const channel = (i: number) => {
    const value = material.coefficients[i]!.reduce((sum, coefficient, j) => sum + coefficient * terms[j]!,
      material.intercept[i]!);
    return Math.max(0, Math.min(255, Math.round(value)));
  };
  return [channel(0), channel(1), channel(2)];
}

export function paintPublishedSpiral(context: CanvasRenderingContext2D, data: DearSpiral,
                                     material: RibbonMaterial, mood: SpiralMood) {
  const [width, height] = data.frame;
  context.clearRect(0, 0, width, height);
  context.fillStyle = context.strokeStyle = '#000';
  context.lineWidth = .18;
  context.lineJoin = 'round';
  for (const band of spiralPaths(data)) {
    const path = new Path2D(band.path);
    context.fill(path);
    context.stroke(path);
  }
  const image = context.getImageData(0, 0, width, height);
  const ribbon = sampleRibbon(data);
  for (let i = 0; i < image.data.length; i += 4) {
    const alpha = image.data[i + 3]!;
    if (alpha <= 120) {
      image.data[i + 3] = 0;
      continue;
    }
    const index = i / 4;
    const x = index % width + .5;
    const y = Math.floor(index / width) + .5;
    let nearest = ribbon[0]!;
    let best = Infinity;
    for (const mark of ribbon) {
      const distance = (x - mark.x) ** 2 + (y - mark.y) ** 2;
      if (distance < best) {
        best = distance;
        nearest = mark;
      }
    }
    const position = ((x - nearest.x) * nearest.ox + (y - nearest.y) * nearest.oy) / nearest.offsetSquared;
    const cross = Math.max(-1, Math.min(1, position));
    const blue = blueAt(material, nearest.nx, nearest.ny, cross, nearest.t);
    image.data.set([...recolorSpiral(blue, mood), 255], i);
  }
  context.putImageData(image, 0, 0);
}
