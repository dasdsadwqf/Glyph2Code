export interface TemperaturePercentile {
  temperature: number;
  percentile: number;
}

export interface ThermoData {
  frame: [number, number, number, number];
  mode: 'axes' | 'ticks';
  palette: 'gallery' | 'dashboard';
  knots: TemperaturePercentile[];
  observation: TemperaturePercentile;
  hover?: TemperaturePercentile;
}

const gallery = ['#a9d9eb','#11811c','#9ed12e','#fbf547','#f2bd36','#f59527','#f52f2d'];
const dashboard = ['#a6d9eb','#078f12','#91d826','#fef52a','#ffc019','#fa8e1c','#f52f2d'];
const finite = (x: number, fallback: number) => Number.isFinite(x) ? x : fallback;

export function temperatureY(temperature: number) {
  return 40 - Math.min(40, Math.max(0, finite(temperature, 0)));
}

export function percentileY(percentile: number) {
  return 40 - .4 * Math.min(100, Math.max(0, finite(percentile, 0)));
}

export function thermoBands(data: ThermoData) {
  let leftBottom = 40;
  let rightBottom = 40;
  const colors = data.palette === 'gallery' ? gallery : dashboard;
  return data.knots.map((point, i) => {
    const leftTop = Math.min(leftBottom, temperatureY(point.temperature));
    const rightTop = Math.min(rightBottom, percentileY(point.percentile));
    const band = { leftBottom, rightBottom, leftTop, rightTop, fill: colors[Math.min(i, colors.length-1)]! };
    leftBottom = leftTop;
    rightBottom = rightTop;
    return band;
  });
}
