export type BurgerRole = 'top' | 'base' | 'lettuce' | 'bacon' | 'cheese' | 'patty' | 'sauce';

export interface BurgerPart {
  role: BurgerRole;
  shape: 'dome' | 'pill' | 'round' | 'rect' | 'triangle' | 'kite' | 'wave' | 'lower';
  cx: number;
  y: number;
  width: number;
  height: number;
  color: string;
  count: number;
  curvature?: number;
  waveProfile?: { turns: number; phaseRadians: number; cap: number };
}

export interface BurgerData {
  parts: BurgerPart[];
  sugarRole?: 'top' | 'base';
  nutrients?: [number, number, number, number];
  figure5IronDailyValue?: number;
  figure5IronRole?: 'top' | 'base';
  partOrder?: 'input';
}

export const burgerRoles: Record<BurgerRole,string> = {
  top: 'Top bun', base: 'Bottom bun', lettuce: 'Lettuce', bacon: 'Bacon', cheese: 'Cheese', patty: 'Patty', sauce: 'Sauce layer',
};

export function layoutBurger(data: BurgerData, counts: readonly number[], sugar: number) {
  let flow = 0;
  return data.parts.flatMap((part,index) => {
    const decoration = part.role==='cheese';
    const count = Math.max(0,Math.min(5,Math.round(Number(counts[index] ?? part.count)||0)));
    const y = part.y+flow;
    const scaling = part.role===data.sugarRole ? Math.max(.1,Math.min(2,Number(sugar)||0)) : 1;
    const height = part.height*(part.role==='top' ? scaling : 1);
    const width = part.width*scaling;
    if (!decoration) flow += height*count-part.height*part.count;
    return Array.from({ length: count }, (_,i) => ({ ...part, y:y+i*height, width,height }));
  });
}

export function domePath(part: BurgerPart) {
  const { cx,y,width,height } = part;
  const power = 2/(part.curvature ?? 2);
  const points = Array.from({ length: 73 }, (_,i) => {
    const angle = Math.PI*i/72;
    const cosine = Math.cos(angle);
    const x = cx-Math.sign(cosine)*Math.abs(cosine)**power*width/2;
    const yy = y+height*(1-Math.sin(angle)**power);
    return `${x.toFixed(4)},${yy.toFixed(4)}`;
  });
  return `M${points.join('L')}Z`;
}

export function wavePath(part: BurgerPart) {
  const { cx,y,width,height } = part;
  const { turns,phaseRadians,cap } = part.waveProfile ?? { turns:3,phaseRadians:0,cap:0 };
  const corners = (step: number, reverse: boolean) => Array.from({ length: 33 }, (_,i) => {
    const t = reverse ? 1-i/32 : i/32;
    const offset = cap+(width-2*cap)*t;
    const x = cx-width/2+offset;
    const yy = y+height*(step+.13*Math.cos(2*Math.PI*turns*offset/width+phaseRadians));
    return `${x.toFixed(2)},${yy.toFixed(2)}`;
  });
  const top = corners(.16,false);
  const bottom = corners(.84,true);
  if (!cap) return `M${[...top,...bottom].join('L')}Z`;
  const [firstBottom,...restBottom] = bottom;
  const midpoint = (a: string,b: string) => (Number(a.split(',')[1])+Number(b.split(',')[1]))/2;
  return `M${top.join('L')}Q${cx+width/2+cap},${midpoint(top.at(-1)!,firstBottom!)} ${firstBottom}`
    + `L${restBottom.join('L')}Q${cx-width/2-cap},${midpoint(bottom.at(-1)!,top[0]!)} ${top[0]}Z`;
}

export function lowerBunPath(part: BurgerPart) {
  const { cx,y,width,height } = part;
  const left = cx-width/2;
  const right = cx+width/2;
  const bottom = y+height;
  const rx = width*.22;
  const ry = height*.8;
  return `M${left},${y}H${right}V${bottom-ry}A${rx},${ry} 0 0 1 ${right-rx},${bottom}`
    + `H${left+rx}A${rx},${ry} 0 0 1 ${left},${bottom-ry}Z`;
}

export function nutrientColor(value: number) {
  const intensity = Math.max(0,Math.min(1,Number(value)||0));
  const channels = [251,220,178].map((a,i) => Math.round(a+([245,170,70][i]-a)*intensity));
  return `rgb(${channels.join(',')})`;
}

export function pastelBaseOpacity(ironDailyValue: number | undefined): number | undefined {
  if (ironDailyValue === undefined) return undefined;
  // Recovered Figure 5 display scale. The input is Iron (% Daily Value)
  // within the observed figure range, not a unit opacity or a mass in mg.
  if (!Number.isFinite(ironDailyValue) || ironDailyValue < 15 || ironDailyValue > 35) {
    throw new RangeError('Figure 5 iron must be between 15 and 35 percent of daily value');
  }
  return .2 + (ironDailyValue - 15) * .03;
}

export interface Figure5PastelValues {
  sugarsG: number;
  greenLayers: number;
  baconLayers: number;
  ironDailyValuePercent: number;
}

export function figure5PastelBurger(values: Figure5PastelValues): BurgerData {
  const { sugarsG, greenLayers, baconLayers, ironDailyValuePercent } = values;
  if (!Number.isInteger(sugarsG) || sugarsG < 6 || sugarsG > 14) {
    throw new RangeError('Figure 5 sugars must be an integer between 6 and 14 grams');
  }
  if (![greenLayers, baconLayers].every(count => Number.isInteger(count) && count >= 0 && count <= 2)) {
    throw new RangeError('Figure 5 repeat counts must be integers between 0 and 2');
  }
  if (pastelBaseOpacity(ironDailyValuePercent) === undefined) {
    throw new RangeError('Figure 5 iron is required');
  }

  // Shared display measurements from the main panel of the author's Figure 5.
  const topWidth = 54.75 + 15.375 * sugarsG;
  const topHeight = .505 * topWidth;
  const layerHeight = 40;
  const firstRed = topHeight + greenLayers * layerHeight;
  const baseY = firstRed + baconLayers * layerHeight;
  const bun = '#f9df9a';
  return {
    figure5IronDailyValue: ironDailyValuePercent,
    parts: [
      { role: 'top', shape: 'dome', cx: 0, y: 0, width: topWidth, height: topHeight, color: bun, count: 1, curvature: 2 },
      { role: 'lettuce', shape: 'pill', cx: 0, y: topHeight, width: 211, height: layerHeight, color: '#c7e0bd', count: greenLayers },
      { role: 'bacon', shape: 'pill', cx: 0, y: firstRed, width: 211, height: layerHeight, color: '#ed7373', count: baconLayers },
      { role: 'base', shape: 'round', cx: 0, y: baseY, width: 211, height: 55, color: bun, count: 1 },
      // This fixed overlay touches the first red layer, or the base when
      // there is no red layer. The historical renderer calls it "cheese".
      { role: 'cheese', shape: 'triangle', cx: 41, y: firstRed, width: 59, height: 29, color: '#eb9815', count: 1 },
    ],
  };
}

export interface Figure5BlockValues {
  totalFatG: number;
  sugarsG: number;
  greenLayers: number;
  brownLayers: number;
  ironDailyValuePercent: number;
}

export function figure5BlockBurger(values: Figure5BlockValues): BurgerData {
  const { totalFatG, sugarsG, greenLayers, brownLayers, ironDailyValuePercent } = values;
  if (!Number.isInteger(totalFatG) || totalFatG < 8 || totalFatG > 43 ||
      !Number.isInteger(sugarsG) || sugarsG < 6 || sugarsG > 14) {
    throw new RangeError('Block gallery fat and sugar must be integers in the observed ranges');
  }
  if (![greenLayers, brownLayers].every(count => Number.isInteger(count) && count >= 0 && count <= 2)) {
    throw new RangeError('Block gallery repeat counts must be integers between 0 and 2');
  }
  if (pastelBaseOpacity(ironDailyValuePercent) === undefined) {
    throw new RangeError('Block gallery iron is required');
  }

  const topWidth = 61.5 + 1.94 * totalFatG;
  const redWidth = 21.5 + 7.75 * sugarsG;
  const redY = topWidth / 2 - 6;
  const greenY = redY + 13;
  const brownY = redY + 10 + greenLayers * 10.5;
  const baseY = brownLayers ? brownY + brownLayers * 20 - 8 : redY + greenLayers * 10.5 + 2;
  const brownPanels: BurgerPart[] = Array.from({ length: brownLayers }, (_, index) => ({
    role: 'patty', shape: 'rect', cx: 0, y: brownY + index * 20 - (greenLayers ? 1 : 0), width: 98,
    height: index === brownLayers - 1 ? 18 : 20, color: '#a57123', count: 1,
  }));
  const bun = '#ecd54e';
  return {
    figure5IronDailyValue: ironDailyValuePercent,
    parts: [
      { role: 'top', shape: 'dome', cx: 0, y: 0, width: topWidth, height: redY + 5, color: bun, count: 1, curvature: 2 },
      { role: 'bacon', shape: 'rect', cx: 0, y: redY, width: redWidth, height: 20, color: '#d45127', count: 1 },
      { role: 'lettuce', shape: 'wave', cx: 0, y: greenY, width: 124, height: 10.5, color: '#bad53c', count: greenLayers },
      ...brownPanels,
      { role: 'base', shape: 'round', cx: 0, y: baseY, width: 112, height: 29, color: bun, count: 1 },
    ],
  };
}

export interface Figure5LayeredValues {
  totalFatG: number;
  sugarsG: number;
  redLayers: number;
  bottomLayers: number;
  ironDailyValuePercent: number;
}

export function figure5LayeredBurger(values: Figure5LayeredValues): BurgerData {
  const { totalFatG, sugarsG, redLayers, bottomLayers, ironDailyValuePercent } = values;
  if (!Number.isInteger(totalFatG) || totalFatG < 8 || totalFatG > 43 ||
      !Number.isInteger(sugarsG) || sugarsG < 6 || sugarsG > 14) {
    throw new RangeError('Layered gallery fat and sugar must be integers in the observed ranges');
  }
  if (![redLayers,bottomLayers].every(count => Number.isInteger(count) && count >= 0 && count <= 2)) {
    throw new RangeError('Layered gallery repeat counts must be integers between 0 and 2');
  }
  if (pastelBaseOpacity(ironDailyValuePercent) === undefined) {
    throw new RangeError('Layered gallery iron is required');
  }

  const greenWidth = 70 + 2.035 * totalFatG;
  const kiteWidth = 17 + 5.35 * sugarsG;
  const kiteHeight = .40 * kiteWidth;
  const kiteY = redLayers ? 47 + (redLayers - 1) * 22 : 53 - kiteHeight;
  const bottomY = 60 + 2 * (sugarsG - 7) + Math.max(0,redLayers - 1) * 22;
  const bun = '#f5a844';
  return {
    figure5IronDailyValue: ironDailyValuePercent, figure5IronRole: 'top', partOrder: 'input',
    parts: [
      { role: 'top', shape: 'dome', cx: 0, y: 0, width: 108, height: 44, color: bun, count: 1, curvature: 2.6 },
      { role: 'lettuce', shape: 'pill', cx: 0, y: 40, width: greenWidth, height: 11, color: '#90c75d', count: 1 },
      { role: 'bacon', shape: 'pill', cx: 0, y: 48.3, width: 105, height: 22, color: '#e9502c', count: redLayers },
      { role: 'cheese', shape: 'kite', cx: 0, y: kiteY, width: kiteWidth, height: kiteHeight, color: '#f7e28d', count: 1 },
      { role: 'base', shape: 'pill', cx: 0, y: bottomY, width: 123, height: 22, color: bun, count: bottomLayers },
    ],
  };
}

export interface Figure5WaveValues {
  totalFatG: number;
  sugarsG: number;
  redLayers: number;
  yellowLayers: number;
  ironDailyValuePercent: number;
}

export function figure5WaveBurger(values: Figure5WaveValues): BurgerData {
  const { totalFatG, sugarsG, redLayers, yellowLayers, ironDailyValuePercent } = values;
  if (!Number.isInteger(totalFatG) || totalFatG < 8 || totalFatG > 43 ||
      !Number.isInteger(sugarsG) || sugarsG < 6 || sugarsG > 14) {
    throw new RangeError('Wave gallery fat and sugar must be integers in the observed ranges');
  }
  if (![redLayers,yellowLayers].every(count => Number.isInteger(count) && count >= 0 && count <= 2)) {
    throw new RangeError('Wave gallery repeat counts must be integers between 0 and 2');
  }
  if (pastelBaseOpacity(ironDailyValuePercent) === undefined) {
    throw new RangeError('Wave gallery iron is required');
  }

  // Figure 5 supplies display-size evidence. The numerical fat column here
  // is the candidate taken from the visible data editor and nutrition match.
  const topWidth = 54 + 1.75 * totalFatG;
  const topHeight = .385 * topWidth;
  const greenY = topHeight - 2.5;
  const redY = greenY + 11;
  const yellowY = redY + 14.5 * redLayers;
  const baseY = yellowY + 11 * yellowLayers;
  const reds: BurgerPart[] = Array.from({ length:redLayers },(_,index) => ({
    role:'bacon', shape:'rect', cx:0, y:redY+14.5*index,width:101,height:13,color:'#ca391b',count:1,
  }));
  return { figure5IronDailyValue:ironDailyValuePercent, parts:[
    { role:'top',shape:'dome',cx:0,y:0,width:topWidth,height:topHeight,color:'#da8f2c',count:1,curvature:2 },
    ...reds,
    { role:'lettuce',shape:'wave',cx:0,y:greenY,width:31+9.2*sugarsG,height:13.5,color:'#72ac6b',count:1,
      waveProfile:{turns:2.61,phaseRadians:-1.83,cap:3} },
    { role:'sauce',shape:'pill',cx:0,y:yellowY,width:115,height:11,color:'#e7c942',count:yellowLayers },
    { role:'base',shape:'lower',cx:0,y:baseY,width:100,height:24.5,color:'#da8f2c',count:1 },
  ] };
}
