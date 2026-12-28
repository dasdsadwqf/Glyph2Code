import { fanSector } from '../_shared/biofabric-motif.ts';

export type NeighborStatus = 'previous' | 'expanded' | 'selected';
type Point = [number, number];

interface BaseGlyph {
  reference: [number, number, number, number];
  atlasSize: Point;
  pdfScale: number;
  panel: 'neighbors' | 'structures' | 'alternatives' | 'history';
  center: Point;
  radius: number;
}
interface Vertex {
  x: number;
  y: number;
  radius: number;
  size: number;
  outline: number;
}
export interface RadialAxis {
  label: string;
  angle: number;
  value: number;
  caption: Point;
}
export type SuggestiveGlyphData = BaseGlyph & (
  { mode: 'neighbors'; unexplored: number; status: NeighborStatus; innerRadius: number }
  | { mode: 'structure'; role: 'example' | 'suggestion'; ringWidth: number;
      nodes: Vertex[]; links: [number, number][]; linkWidth: number }
  | { mode: 'radial'; axes: RadialAxis[]; type: 'area' | 'bars'; combinedSize: number }
);

export const neighborColor = { selected: '#f7a46a', previous: '#c3c4c6', expanded: '#5166a6' };
export const roleColor = { example: '#8398c0', suggestion: '#f58769' };

function unit(value: number) {
  return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
}

export function vertexColor(value: number) {
  return ['#d5e3f1','#95c0d5','#518cb7','#2d5897'][Math.round(unit(value)*3)];
}

export function radialColor(value: number) {
  const tone = .25 + .75*unit(value);
  return `rgb(${[85,136,198].map(channel => Math.round(255+(channel-255)*tone)).join(' ')})`;
}

export function neighborSector(radius: number, fraction: number) {
  return fraction > 0 ? fanSector(radius, -90, unit(fraction)*360) : '';
}

export function polarProjection(axes: RadialAxis[], radius: number) {
  return axes.map(axis => {
    const angle = axis.angle * Math.PI/180;
    const extent = radius*unit(axis.value);
    const direction = [Math.sin(angle), -Math.cos(angle)];
    return { ...axis, extent,
      tip: direction.map(d => d*extent),
      guide: direction.map(d => d*radius),
      segment: extent ? fanSector(extent, axis.angle-112.5, 45) : '',
    };
  });
}

export function diagramLinks<T>(nodes: T[], links: [number, number][]) {
  return links.flatMap(([a,b]) => nodes[a] && nodes[b] ? [{ from:nodes[a], to:nodes[b] }] : []);
}
