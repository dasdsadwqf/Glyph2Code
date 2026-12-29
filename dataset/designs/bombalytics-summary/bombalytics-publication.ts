import { paintBombalyticsDrawOptics } from './bombalytics-draw-optics.ts';
import recipe from './bombalytics-publication-registration.json' with { type: 'json' };
import { bombaGeometry, type BombaData } from './bombalytics-summary.ts';
import { planSbssKernelImageSampling, sampleSbssKernelGray } from '../_shared/sbss-kernel-publication-sampling.ts';

type Bounds = readonly [number, number, number, number];
type Pair = readonly [number, number];
type Outcome = 'win' | 'tie' | 'lose';
type Mode = 'full' | 'duration' | 'teamAOutcome' | 'teamBOutcome' | 'teamAMetric' | 'teamBMetric';
type SourceEvidence = { n: number; sourcePixelsSHA256: string; sourcePDFSHA256: string };

export interface BombalyticsPublicationRegistration {
  readonly sourceKey: string;
  readonly gameNumber: number;
  readonly fixedPage4xBounds: Bounds;
}

interface Mark {
  readonly x: number;
  readonly baseline: number;
  readonly size: number;
  readonly color: string;
  readonly opacity: number;
  readonly codepoint: number;
}

const outcomes = {
  win: { codepoint: 0xe013, color: '#31a354', opacity: 1, ratio: 0.8 },
  lose: { codepoint: 0xe014, color: '#e41a1c', opacity: 0.5, ratio: 0.5 },
  tie: { codepoint: 0xe030, color: '#000000', opacity: 1, ratio: 0.8 },
};
const byValue: Record<number, Outcome> = { [-1]: 'lose', [0]: 'tie', [1]: 'win' };
const family = 'BombalyticsAuthorHalflings';
const loadedFonts = new Map<string, Promise<FontFace>>();

function equal(a: unknown, b: readonly number[]): boolean {
  return Array.isArray(a) && a.length === b.length && a.every((v, i) => v === b[i]);
}

export function isBombalyticsPublicationSource(data: BombaData, registration: BombalyticsPublicationRegistration) {
  const evidence = data.sourceEvidence as SourceEvidence | undefined;
  return data.inputKind === 'record' && Boolean(evidence) &&
    evidence?.n === registration.gameNumber && evidence?.sourcePDFSHA256 === recipe.sourcePDFSHA256;
}

export function planBombalyticsPublication(data: BombaData, registration: BombalyticsPublicationRegistration) {
  const key = registration?.sourceKey as keyof typeof recipe.cases | undefined;
  const fixed = key && recipe.cases[key];
  if (!fixed || !isBombalyticsPublicationSource(data, registration) ||
      registration.gameNumber !== fixed.publicationSampling.gameNumber ||
      !equal(registration.fixedPage4xBounds, fixed.publicationSampling.fixedPage4xBounds) ||
      (data.sourceEvidence as SourceEvidence).sourcePixelsSHA256 !== fixed.sourceRGBSHA256) {
    throw new TypeError('Bombalytics sampling must match the registered match and original frame.');
  }
  const geometry = bombaGeometry(data);
  const game = recipe.games.find(row => row.n === registration.gameNumber);
  if (!game || data.record?.id !== game.recordId || data.record.durationStates !== game.duration ||
      data.options?.metric !== 'laidBomb' || data.options.metricMax !== recipe.metricMax ||
      data.options.durationMax !== recipe.durationMax || geometry.selection !== null ||
      !data.record.teams.every((team, i) => team.metrics.laidBomb === game.laidBomb[i]) ||
      !geometry.outcomes.every((slot, i) => slot.kind === byValue[game.outcomes[i]])) {
    throw new TypeError('Bombalytics source match or shared count scale changed.');
  }
  const [width, height] = recipe.nativeImageSize as [number, number];
  const [l, t, r, b] = recipe.nativeImagePdfBounds;
  const sampling = planSbssKernelImageSampling({
    sourceKey: registration.sourceKey, nativeImageSize: [width, height],
    fixedPage4xBounds: registration.fixedPage4xBounds,
    nativeToPage4x: [4 * (r - l) / width, 0, 0, 4 * (b - t) / height, 4 * l, 4 * t],
  });
  if (!equal(data.frame, sampling.outputSize)) throw new TypeError('Bombalytics sample frame size mismatch.');
  return { sampling, game, nativeImageSize: [width, height] as const };
}

type Plan = ReturnType<typeof planBombalyticsPublication>;

function rectangle(x: number, y: number, w: number, h: number, fill: string,
  stroke = 'none', strokeWidth = 1, opacity = 1) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" opacity="${opacity}" />`;
}

function line(x: number, y: number, color: string, opacity: number) {
  return `<line x1="${x}" x2="700" y1="${y}" y2="${y}" stroke="${color}" opacity="${opacity}" />`;
}

export function bombalyticsNativePaint(plan: Plan, mode: Mode = 'full') {
  const layout = recipe.layout;
  const all = mode === 'full';
  const games = all ? recipe.games : [plan.game];
  const { cssCellSize: cell, cssDurationBaseline: baseline } = layout;
  const parts: string[] = [];
  const icons: Mark[] = [];
  if (all) parts.push(line(layout.cssColumnStarts[0], 58, '#808080', 0.5));
  if (all || mode === 'duration') {
    for (const game of games) {
      const column = layout.cssColumnStarts[game.n - 1];
      const height = layout.cssDurationCapacity * game.duration / recipe.durationMax;
      const style = recipe.durationStyle;
      parts.push(rectangle(column + cell, baseline - height, style.width, height, style.fill, '#808080', style.strokeWidth));
    }
  }
  if (all) {
    parts.push(line(layout.cssColumnStarts[0], baseline, '#000000', 1));
    for (const [i, column] of layout.cssColumnStarts.entries()) {
      if (i % 2 === 0) parts.push(rectangle(column, 3, layout.cssColumnStep, baseline - 3, '#d3d3d3', 'none', 1, 0.2));
    }
  }
  for (const game of games) {
    const column = layout.cssColumnStarts[game.n - 1];
    for (const index of [0, 1]) {
      const side = index === 0 ? 'A' : 'B';
      if (all || mode === `team${side}Outcome`) {
        const style = outcomes[byValue[game.outcomes[index]]];
        const unit = (cell - 4) * style.ratio / recipe.outcomeUnitsPerEm;
        icons.push({ x: column + cell / 2, baseline: layout.cssOutcomeRows[index] + 1040 * unit,
          size: unit * recipe.outcomeUnitsPerEm, codepoint: style.codepoint, color: style.color, opacity: style.opacity });
      }
      if (all || mode === `team${side}Metric`) {
        const top = layout.cssMetricRows[index];
        const barHeight = (cell - 4) * game.laidBomb[index] / recipe.metricMax;
        parts.push(rectangle(column + 5, top, cell - 10, cell, '#ffffff', '#000000'));
        if (barHeight) parts.push(rectangle(column + 6, top + cell - 1 - barHeight, cell - 12, barHeight, '#808080', '#808080'));
      }
    }
  }
  const [width, height] = plan.nativeImageSize;
  const [[sx, tx], [sy, ty]] = recipe.cssToNativeAffine;
  const bg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<rect width="${width}" height="${height}" fill="#ffffff" />` +
    `<g transform="matrix(${sx} 0 0 ${sy} ${tx} ${ty})">${parts.join('')}</g></svg>`;
  return { background: bg, icons };
}

async function loadFont(url: string) {
  const prior = loadedFonts.get(url);
  if (prior) return prior;
  const font = new FontFace(family, `url("${url}") format("woff2")`);
  const pending = font.load().then(face => {
    const fonts = document.fonts as FontFaceSet & { add(font: FontFace): FontFaceSet };
    fonts.add(face);
    return face;
  }).catch(error => {
    loadedFonts.delete(url);
    throw error;
  });
  loadedFonts.set(url, pending);
  return pending;
}

function paintIcons(ctx: CanvasRenderingContext2D, icons: Mark[], drawOptics: boolean) {
  const [[sx, dx], [sy, dy]] = recipe.cssToNativeAffine;
  const width = 46, height = 47;
  const mask = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true });
  if (!mask) throw new Error('Cannot create Bombalytics match outcome overlay.');
  for (const icon of icons) {
    if (drawOptics && icon.codepoint === outcomes.tie.codepoint) {
      paintBombalyticsDrawOptics(ctx, icon, [[sx, dx], [sy, dy]]);
      continue;
    }
    const left = Math.floor(sx * icon.x + dx) - 23;
    const top = Math.floor(sy * icon.baseline + dy) - 45;
    const patch = ctx.getImageData(left, top, width, height);
    const clip = [-1 / 3, 0, 1 / 3].map(offset => {
      mask.resetTransform();
      mask.clearRect(0, 0, width, height);
      mask.setTransform(sx, 0, 0, sy, dx - left - offset, dy - top);
      mask.font = `${icon.size}px ${family}`;
      mask.textAlign = 'center';
      mask.fillText(String.fromCodePoint(icon.codepoint), icon.x, icon.baseline);
      return mask.getImageData(0, 0, width, height).data;
    });
    const colors = [1, 3, 5].map(i => Number.parseInt(icon.color.slice(i, i + 2), 16));
    for (let p = 0; p < patch.data.length; p += 4) {
      for (let c = 0; c < 3; c++) {
        const weight = icon.opacity * clip[c][p + 3] / 255;
        patch.data[p + c] = patch.data[p + c] * (1 - weight) + colors[c] * weight;
      }
    }
    ctx.putImageData(patch, left, top);
  }
}

export async function paintBombalyticsPublication(canvas: HTMLCanvasElement, plan: Plan, fontUrl: string,
  stillCurrent: () => boolean, mode: Mode = 'full'): Promise<void> {
  const { background, icons } = bombalyticsNativePaint(plan, mode);
  const native = canvas.ownerDocument.createElement('canvas');
  [native.width, native.height] = plan.nativeImageSize;
  const target = canvas.getContext('2d', { alpha: false });
  const ctx = native.getContext('2d', { alpha: false, willReadFrequently: true });
  if (!ctx || !target) throw new Error('Bombalytics source canvas unavailable.');
  const url = URL.createObjectURL(new Blob([background], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const image = canvas.ownerDocument.createElement('img');
    image.src = url;
    await Promise.all([image.decode(), icons.length ? loadFont(fontUrl) : null]);
    if (!stillCurrent()) return;
    ctx.drawImage(image, 0, 0);
    if (icons.length) paintIcons(ctx, icons, plan.game.n === 2 || plan.game.n === 5);
    const [left, top, right, bottom] = plan.sampling.nativePatch;
    const patch = ctx.getImageData(left, top, right - left, bottom - top);
    const rgba = [0, 1, 2].map(channel => {
      const data = Uint8Array.from({ length: patch.width * patch.height }, (_, i) => patch.data[4 * i + channel]);
      return sampleSbssKernelGray(plan.sampling, data);
    });
    const [width, height] = plan.sampling.outputSize;
    const output = target.createImageData(width, height);
    for (let i = 0; i < width * height; i++) output.data.set([rgba[0][i], rgba[1][i], rgba[2][i], 255], 4 * i);
    target.putImageData(output, 0, 0);
  } finally {
    URL.revokeObjectURL(url);
  }
}
