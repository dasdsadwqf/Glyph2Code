type Box = [number, number, number, number];

export interface EquipmentPoint {
  position: [number, number];
  duration: number;
  recentness: number;
  selected: boolean;
}
export interface EquipmentPointData {
  reference: Box;
  plot: Box;
  radiusUnit: number;
  atlasSize: [number, number];
  points: EquipmentPoint[];
}

const ramp = [[247,249,252],[192,203,221],[132,154,184],[73,103,146],[17,50,104]];
const unit = (v: number) => Number.isFinite(v) ? Math.max(0,Math.min(1,v)) : 0;

export function pointEncoding(point: EquipmentPoint, plot: Box, reference: Box, radiusUnit: number) {
  const [left,top,width,height]=plot;
  const t=unit(point.recentness)*4;
  const stop=Math.min(3,Math.floor(t));
  const color=ramp[stop].map((channel,i) => Math.round(channel+(t-stop)*(ramp[stop+1][i]-channel)));
  return {
    center: [left+width*unit(point.position[0])-reference[0], top+height*unit(point.position[1])-reference[1]],
    radius: Math.max(0, point.duration)*radiusUnit,
    color: `rgb(${color.join(' ')})`,
    stroke: point.selected ? '#cd456d' : '#7c8fa7',
    strokeOpacity: point.selected ? .9 : .48,
    strokeWidth: point.selected ? .98 : .78,
  };
}
