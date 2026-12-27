import font from './vci-numeric-font.json' with {type: 'json'};

type Point = readonly [number, number];
type Sample = {x: number; y: number; width: number; opacity: number};
type Baseline = {y: number; strokeWidth: number; tickX: number; tickHeight: number};

export const vciPublicationFontSize = font.fontSize;

function append(samples: Sample[], x: number, y: number, opacity: number) {
  if (opacity <= 0) return;
  const previous = samples.at(-1);
  if (previous?.y === y && previous.x + previous.width === x && previous.opacity === opacity) {
    previous.width++;
  } else {
    samples.push({x, y, width: 1, opacity});
  }
}

export function vciPublicationBaseline(rule: Baseline, width: number, height: number): Sample[] {
  const half = rule.strokeWidth / 2;
  const samples: Sample[] = [];
  const rectangle = (x1: number, y1: number, x2: number, y2: number) => {
    const lattice = (value: number, divisions: number) => Math.floor(value * divisions);
    const left = lattice(x1, 17), right = lattice(x2, 17);
    const top = lattice(y1, 15), bottom = lattice(y2, 15);
    for (let y = Math.max(0, Math.floor(top / 15)); y < Math.min(height, Math.ceil(bottom / 15)); y++) {
      const rows = Math.min((y + 1) * 15, bottom) - Math.max(y * 15, top);
      for (let x = Math.max(0, Math.floor(left / 17)); x < Math.min(width, Math.ceil(right / 17)); x++) {
        const columns = Math.min((x + 1) * 17, right) - Math.max(x * 17, left);
        append(samples, x, y, rows * columns / 255);
      }
    }
  };
  rectangle(0, rule.y - half, width, rule.y + half);
  if (rule.tickHeight > 0) {
    rectangle(rule.tickX - half, rule.y, rule.tickX + half, rule.y + rule.tickHeight);
  }
  return samples;
}

const glyphs = font.glyphs as unknown as Readonly<Record<string, readonly (
  readonly [number, number, number, string]
)[]>>;

export function vciPublicationNumber(text: string, baseline: Point, width: number, height: number): Sample[] {
  if (!/^~\d\.\d{2}$/.test(text)) throw new Error('Expected a numeric VCI distance label');
  // DejaVu Sans PDF widths and the figure's per-character TJ adjustments, in em units.
  const advances = [.8378, .6362, .3178, .6362];
  const samples: Sample[] = [];
  let [originX, originY] = baseline;
  originY = Math.round(originY);
  for (const [index, char] of Array.from(text).entries()) {
    const phase = Math.round(originX * 4);
    const [left, top, glyphWidth, alpha] = glyphs[char]![(phase % 4 + 4) % 4]!;
    const x0 = Math.floor(phase / 4) + left;
    const y0 = originY + top;
    for (let offset = 0; offset < alpha.length / 2; offset++) {
      const x = x0 + offset % glyphWidth;
      const y = y0 + Math.floor(offset / glyphWidth);
      if (x < 0 || y < 0 || x >= width || y >= height) continue;
      append(samples, x, y, Number.parseInt(alpha.slice(offset * 2, offset * 2 + 2), 16) / 255);
    }
    if (index < advances.length) originX += advances[index]! * font.fontSize;
  }
  return samples;
}
