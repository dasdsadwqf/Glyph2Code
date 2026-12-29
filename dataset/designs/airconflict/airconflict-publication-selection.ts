export interface AirPublicationSelection {
  origin: [number, number];
  unitSize: [number, number];
  sampling?: 'native-grid';
}

export interface AirPublicationSelectionRect {
  x: number;
  y: number;
  width: number;
  height: number;
  opacity?: number;
}

// Each column follows the signed initial dash spans observed in the PDF.
const columns = [
  { x: 0, segments: [[0, 5], [7, 8]] },
  { x: 2, segments: [[0, 3], [5, 7]] },
  { x: 4, segments: [[0, 8]] },
  { x: 6, segments: [[0, 3], [5, 7]] },
] as const;

export function airPublicationSelectionRects(pattern: AirPublicationSelection, radius: number): AirPublicationSelectionRect[] {
  const [ox, oy] = pattern.origin;
  const [ux, uy] = pattern.unitSize;
  if (![ox, oy, ux, uy, radius].every(Number.isFinite) || Math.min(ux, uy, radius) <= 0) {
    throw Error('Published selection texture needs a valid origin, pattern unit and radius');
  }
  const periodX = ux * 8;
  const periodY = uy * 8;
  // Move the origin by full periods only, keeping every local bound finite.
  const startX = ox % periodX;
  const startY = oy % periodY;
  const minX = Math.floor((-radius - startX) / periodX) - 1;
  const maxX = Math.ceil((radius - startX) / periodX) + 1;
  const minY = Math.floor((-radius - startY) / periodY) - 1;
  const maxY = Math.ceil((radius - startY) / periodY) + 1;
  if (!Number.isFinite(periodX) || !Number.isFinite(periodY) || (maxX - minX + 1) * (maxY - minY + 1) > 256) {
    throw Error('Published selection texture too dense');
  }
  const result: AirPublicationSelectionRect[] = [];
  for (let ix = minX; ix <= maxX; ix++) {
    for (let iy = minY; iy <= maxY; iy++) {
      for (const { x, segments } of columns) {
        for (const [first, last] of segments) {
          const left = startX + (ix * 8 + x - 1) * ux;
          const top = startY + (iy * 8 + first) * uy;
          const width = 2 * ux;
          const height = (last - first) * uy;
          if (left < radius && left + width > -radius && top < radius && top + height > -radius) {
            result.push({ x: left, y: top, width, height });
          }
        }
      }
    }
  }
  return result;
}
