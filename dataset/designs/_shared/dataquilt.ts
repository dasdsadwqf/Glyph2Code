export interface QuiltRocketData {
  planet: string;
  distanceAu: number;
  frame: [number, number];
  centerX: number;
  bodyWidth: number;
  bodyHeight: number;
  flameBottom: number;
  zeroLength: number;
  unitsPerAu: number;
  mode: 'stretch' | 'repeat';
}

export function rocketFlame(data: QuiltRocketData) {
  const distance = Number.isFinite(data.distanceAu) ? Math.max(0, data.distanceAu) : 0;
  const pitch = data.bodyWidth * .428;
  const tileHeight = data.bodyWidth * .346;
  const length = Math.max(0, data.zeroLength + distance * data.unitsPerAu);
  const endY = data.flameBottom;
  const startY = endY - length;
  // A repeat strip ends at its exact length, so the final stamp can be partial.
  const tiles = data.mode === 'repeat'
    ? Array.from({ length: Math.ceil(length / pitch) }, (_, index) => ({
        offset: index * pitch,
        visibleHeight: Math.min(tileHeight, length - index * pitch),
      }))
    : [];
  return { length, endY, startY, tileHeight, tipHeight: Math.min(length, data.bodyWidth * .265), tiles };
}

export interface QuiltJuiceBoxData {
  juiceId: number;
  sugarGrams: number;
  frame: [number, number];
  left: number;
  width: number;
  bottom: number;
  baseHeight: number;
  minSugar: number;
  unitsPerGram: number;
}

export function juiceBox(data: QuiltJuiceBoxData) {
  const sugar = Number.isFinite(data.sugarGrams) ? data.sugarGrams : data.minSugar;
  const height = data.baseHeight + Math.max(0, sugar - data.minSugar) * data.unitsPerGram;
  const capDepth = data.width * .32;
  return { top: data.bottom - height, bottom: data.bottom, capDepth };
}

export const gasDesigns = {
  hydrogen: { name: 'Hydrogen', symbol: 'H₂', fill: '#caaacb', tilt: -4 },
  carbonDioxide: { name: 'Carbon dioxide', symbol: 'CO₂', fill: '#fff1aa', tilt: 1 },
  nitrogen: { name: 'Nitrogen', symbol: 'N₂', fill: '#9ccb73', tilt: -1 },
  oxygen: { name: 'Oxygen', symbol: 'O₂', fill: '#afdfeb', tilt: -4 },
} as const;

export const fruitDesigns = {
  apple: {
    name: 'Apple', light: '#fd9439', dark: '#dc3021', leaf: true, artBounds: [9, 4, 82, 91],
    silhouette: 'M51 32C82 12 96 41 88 66C82 84 70 99 53 91C41 100 26 93 16 79C2 60 7 22 33 26Q44 26 51 32Z',
  },
  orange: {
    name: 'Orange', light: '#ffd371', dark: '#ed961d', leaf: true, artBounds: [13, 4, 75, 91],
    silhouette: 'M52 31C76 30 88 48 86 68C85 86 70 95 50 94C28 94 12 80 13 61C14 42 31 30 52 31Z',
  },
  pear: {
    name: 'Pear', light: '#f4e475', dark: '#a4b837', leaf: true, artBounds: [17, 4, 62, 92],
    silhouette: 'M48 28C64 27 64 50 77 67C87 85 67 96 50 96C24 96 12 81 21 65C34 44 32 30 48 28Z',
  },
  peach: {
    name: 'Peach', light: '#ffd46a', dark: '#e06a2f', leaf: false, artBounds: [6, 7, 91, 90],
    silhouette: 'M48 10C72 2 88 14 94 36C103 53 89 80 75 90C54 101 32 94 15 78C-1 64 4 28 16 16C26 7 36 6 48 10Z',
  },
} as const;

type IconFrame = { frame: [number, number]; bounds: [number, number, number, number] };
export type QuiltGasData = IconFrame & { mode: 'gas'; category: keyof typeof gasDesigns };
export type QuiltFruitData = IconFrame & {
  mode: 'fruit';
  category: keyof typeof fruitDesigns;
  juiceId: number;
  sugarGrams: number;
  vitaminCMg: number;
};
export type QuiltCategoryData = QuiltGasData | QuiltFruitData;

export interface QuiltTextureData {
  juiceId: number;
  category: keyof typeof fruitDesigns;
  sugarGrams: number;
  frame: [number, number];
  center: [number, number];
  sizeRatio: number;
  diameterScale: number;
  holeRatio: number;
}

export function textureRing(data: QuiltTextureData) {
  const ratio = Number.isFinite(data.sizeRatio) ? Math.max(0, data.sizeRatio) : 0;
  const radius = ratio * data.diameterScale / 2;
  return { radius, inner: radius * data.holeRatio };
}

export const coffeeDesigns = {
  leaf: { name: 'Leaf latte art', sourceDegrees: 8, handle: '#6cc6b4', highlight: '#b9f2df', handleWidth: .38 },
  foam: { name: 'White milk foam', sourceDegrees: 44, handle: '#11191d', highlight: '#53606a', handleWidth: .40 },
  heart: { name: 'Heart latte art', sourceDegrees: 10, handle: '#79cab7', highlight: '#c2f1e0', handleWidth: .38 },
  black: { name: 'Black coffee', sourceDegrees: 354, handle: '#171d20', highlight: '#617077', handleWidth: .32 },
  residue: { name: 'Foam at cup base', sourceDegrees: 26, handle: '#2d1b18', highlight: '#7f5945', handleWidth: .42 },
} as const;

export interface QuiltCoffeeData {
  category: keyof typeof coffeeDesigns;
  weekday: number;
  frame: [number, number];
  center: [number, number];
  relativeDiameter: number;
  diameterScale: number;
  handleDegrees: number;
  handleReach: number;
}

export function cupEncoding(data: Pick<QuiltCoffeeData,'relativeDiameter'|'diameterScale'|'handleDegrees'>) {
  const size = Number.isFinite(data.relativeDiameter) ? Math.max(0,data.relativeDiameter) : 0;
  const angle = Number.isFinite(data.handleDegrees) ? data.handleDegrees : 0;
  return { radius: size*data.diameterScale/2, handleDegrees: (angle%360+360)%360 };
}

export interface QuiltPlanetData {
  planet: string;
  distanceAu: number;
  meanTemperatureC: number;
}

// Figure 3's axis calibration in PDF points, translated to the plot's local origin.
export const quiltPlanetAxes = { origin: [24,70], unitsPerAu: 4.09, unitsPerCelsius: .106 } as const;

export function planetPosition(data: Pick<QuiltPlanetData,'distanceAu'|'meanTemperatureC'>) {
  const { origin, unitsPerAu, unitsPerCelsius } = quiltPlanetAxes;
  return {
    x: origin[0]+data.distanceAu*unitsPerAu,
    y: origin[1]-data.meanTemperatureC*unitsPerCelsius,
  };
}
