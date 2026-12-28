import { annularPath } from '../_shared/smartadp.ts';
import { radialLayerSectors } from '../_shared/glyphCreatorRadial.ts';

export interface CellMotifData {
  frame: [number, number]; center: [number, number];
  radius: number; innerRadius: number; outline: number; start: number; gap: number;
  occurrence: number; occurrenceScale: number; centerColor: string;
  background: string; holeColor: string; backdropRadius: number;
  phenotypes: { name: string; mean: number; deviation: number; color: string; cutoutInset?: number }[];
  significance?: { contrast: number; size: number; corner: [number, number] };
}

const positive = (value: number) => Number.isFinite(value) ? Math.max(0, value) : 0;

export function cellMotifGeometry(data: CellMotifData) {
  const total = data.phenotypes.reduce((sum, p) => sum + positive(p.mean), 0);
  const sectors = radialLayerSectors(data.center, {
    base: data.radius, scale: data.radius - data.innerRadius, inward: true,
    start: data.start, span: 360, gap: data.gap,
    cells: data.phenotypes.map(p => ({ value: 1, weight: p.mean, color: p.color })),
  }).map(sector => {
    const deviation = positive(data.phenotypes[sector.index].deviation);
    const inset = data.phenotypes[sector.index].cutoutInset ?? .5;
    const cutoutStart = sector.start + Math.min(positive(inset), (sector.end - sector.start) - .5);
    const cutoutEnd = Math.min(sector.end - .5, cutoutStart + (total > 0 ? 360 * deviation / total : 0));
    const cutout = cutoutEnd > cutoutStart ? annularPath(...data.center,
      Math.max(data.innerRadius, data.radius - data.outline),
      Math.max(0, data.innerRadius - .5), cutoutStart, cutoutEnd) : '';
    return { ...sector, cutout, cutoutEnd };
  });
  const gray = Math.round(255 * (1 - Math.min(1, positive(data.significance?.contrast ?? 0))));
  return { sectors, centerRadius: data.occurrenceScale * Math.sqrt(positive(data.occurrence)),
    significanceColor: `rgb(${gray},${gray},${gray})` };
}
