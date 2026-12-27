type Point = [number, number];
export interface FilterMatch { color: string; matched: boolean }
export interface Collaborator extends FilterMatch { bearing: number; distance: number }
interface BaseData {
  panel: string;
  reference: [number,number,number,number];
  atlasSize: Point;
  anchor: Point;
  scale: number;
  background: string;
}

export type PopiData = BaseData & (
  { mode: 'grid'; filters: FilterMatch[]; cellSize: number; gap: number }
  | { mode: 'radial'|'list'|'table'; collaborators: Collaborator[]; hideUnmatched: boolean;
      selected: boolean; core: Point; marker: Point; linkWidth: number; selectionRing?: { center: Point; radius: Point; width: number } }
);

export function filterCells(filters: FilterMatch[]) {
  return filters.map((filter,index)=>({
    fill: filter.matched ? filter.color : '#888988',
    slot: [[0,0],[2,0],[0,1],[1,1],[2,1]][index],
  }));
}

export function filterMarkers(collaborators: Collaborator[], hideUnmatched: boolean) {
  return collaborators.flatMap((user,index) => {
    if (hideUnmatched && !user.matched) return [];
    const angle = user.bearing*Math.PI/180;
    const distance = Math.max(0,user.distance);
    return [{index,x:distance*Math.cos(angle),y:distance*Math.sin(angle),
      fill:user.matched ? user.color : '#d9d9d9'}];
  });
}
