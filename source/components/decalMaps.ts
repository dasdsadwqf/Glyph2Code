type Pair=[number,number];

export interface DecalMapsData {
  panel: 'pressure'|'legend';
  mode: 'pressure'|'earthquake'|'reactor';
  reference: [number,number,number,number];
  atlasSize: Pair;
  center: Pair;
  radius: Pair;
  rotation: number;
  level: number;
  lightness: number;
}

const pressureFills=[[145,145,145],[172,140,119],[201,134,91],[227,129,64],[245,125,40]];
const pressureRims=[[128,128,128],[151,107,103],[194,85,67],[218,70,46],[237,33,11]];
const innerRings=[[],[.75],[.535,.75],[.335,.535,.75],[.335,.535,.75]];
const earthquakes=[
  { fill:'#cde6cd',stroke:'#80bc80' }, { fill:'#ccccff',stroke:'#8989fe' },
  { fill:'#e7cee7',stroke:'#b46bb4' }, { fill:'#ffcccc',stroke:'#ff7474' },
];
const reactors=['#167d4d','#009b00','#00b900','#00e100','#00ff00'];

function bin(value: number, size: number) {
  return Number.isFinite(value) ? Math.min(size-1,Math.max(0,Math.round(value))) : 0;
}

function illuminate(rgb: number[], lightness: number) {
  const factor=Number.isFinite(lightness)?Math.max(0,lightness):1;
  return `rgb(${rgb.map(x=>Math.min(255,Math.round(x*factor))).join(' ')})`;
}

export function pressureStyle(level: number, lightness: number) {
  const i=bin(level,5);
  return { fill:illuminate(pressureFills[i],lightness), stroke:illuminate(pressureRims[i],lightness),
    rings:innerRings[i], dot:i===4 };
}
export const earthquakeStyle=(level: number)=>earthquakes[bin(level,4)];
export const reactorColor=(level: number)=>reactors[bin(level,5)];
