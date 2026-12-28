export interface StagingSector {
  state?: string;
  display?: number;
  percent?: number;
  clinical?: number;
  estimated?: number;
}

export interface StagingData {
  panel: string;
  reference: [number,number,number,number];
  atlasSize: [number,number];
  center: [number,number];
  radius: number;
  mode: 'comparison'|'observation'|'prediction';
  centerStyle: 'none'|'cutout'|'observed';
  centerRatio: number;
  ringArrow: boolean;
  sectors: StagingSector[];
}

const unit = (value: number | undefined) => value !== undefined && Number.isFinite(value)
  ? Math.max(0,Math.min(1,value)) : 0;

export function stageSectors(sectors: StagingSector[], radius: number) {
  const step = 360/sectors.length;
  const peak = Math.max(0,...sectors.map(sector => Number.isFinite(sector.percent) ? sector.percent! : 0));
  return sectors.map((sector,i) => {
    const shared = sector.display !== undefined || sector.percent !== undefined;
    const level = sector.percent!==undefined && peak>0 ? sector.percent/peak : sector.display;
    return {
      angle: -90+step*i,
      sweep: step,
      radius: radius*unit(shared?level:0),
      clinical: radius*unit(shared?0:sector.clinical),
      estimated: radius*unit(shared?0:sector.estimated),
    };
  });
}
