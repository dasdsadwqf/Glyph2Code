export type BookJourney = {
  frame: [number, number];
  center: [number, number];
  radius: number;
  stage: number;
  stages: number;
  fill: 'stage' | 'sequence';
  emphasis: 'none' | 'rim' | 'sector';
};

const greenPalette = [
  [248,254,244], [229,244,223], [194,233,189], [153,210,155],
  [115,196,130], [65,166,88], [29,127,68],
];
const highlightColor = '#91add7';

function greenForStage(stage: number, count: number) {
  const index = count === 1 ? 0 : (stage-1)*(greenPalette.length-1)/(count-1);
  const low = greenPalette[Math.floor(index)];
  const high = greenPalette[Math.ceil(index)];
  const blend = index-Math.floor(index);
  return 'rgb('+low.map((channel,i) => Math.round(channel*(1-blend)+high[i]*blend)).join(',')+')';
}

function radialPath(radius: number, startAngle: number, angle: number, filled: boolean) {
  function point(deg: number) {
    const radians = deg*Math.PI/180;
    return `${radius*Math.cos(radians)} ${radius*Math.sin(radians)}`;
  }
  if (angle === 360) {
    return `M${point(startAngle)} A${radius} ${radius} 0 1 1 ${point(startAngle+180)} A${radius} ${radius} 0 1 1 ${point(startAngle)}${filled ? 'Z' : ''}`;
  }
  return `${filled ? 'M0 0 L' : 'M'}${point(startAngle)} A${radius} ${radius} 0 ${angle>180 ? 1 : 0} 1 ${point(startAngle+angle)}${filled ? 'Z' : ''}`;
}

export function bookJourneyEncoding(data: BookJourney) {
  const count = Math.min(100,Math.max(1,Math.round(data.stages)||1));
  const stage = Math.min(count,Math.max(1,Math.round(data.stage)||1));
  const angle = 360/count;
  const slices = data.fill === 'sequence' && count > 1 ? Array.from({ length: count },(_,i) => ({
    color: greenForStage(i+1,count), path: radialPath(data.radius,-90+i*angle,angle,true),
  })) : [];
  const startAngle = -90+(stage-1)*360/count;
  const highlight = data.emphasis === 'none' ? null : {
    startAngle, color: highlightColor, rim: data.emphasis === 'rim',
    path: radialPath(data.radius*(data.emphasis === 'rim' ? 1.019 : 1),startAngle,angle,data.emphasis === 'sector'),
  };
  return { slices, color: greenForStage(stage,count), highlight, label: stage };
}
