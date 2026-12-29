export const materialModes = ['counted-metaphor', 'number', 'dots', 'metaphor', 'hue', 'pictogram'] as const;
export type MaterialMode = typeof materialModes[number];
export const materialLevels = ['Molecule', 'Cellular component', 'Cell', 'Organization', 'Organ', 'Individual', 'Population'];

const orange = '#f79646';
const grey = '#d9d9d9';
const hues = ['#984807', orange, '#fcd5b5', '#f2f2f2', '#b7dee8', '#4bacc6', '#215968'];
type Point = [number, number];
type Style = { fill: string; stroke?: string };
type Encoding = {
  polygons: (Style & { points: Point[] })[];
  circles: (Style & { cx: number; cy: number; r: number })[];
  paths: (Style & { d: string })[];
  text?: number;
};

const dotLayout: Point[][] = [
  [[0, 0]],
  [[-5, 0], [5, 0]],
  [[-5, -5], [5, -5], [0, 5]],
  [[-5, -5], [5, -5], [-5, 5], [5, 5]],
  [[-5, -10], [5, -10], [-5, 0], [5, 0], [0, 10]],
  [[0, -10], [-10, 0], [0, 0], [10, 0], [-5, 10], [5, 10]],
  [[-10, -10], [10, -10], [-10, 0], [0, 0], [10, 0], [-10, 10], [10, 10]],
];

function triangle(x: number, y: number, direction: number, width = 12.4, height = 11.1): Point[] {
  return [[x-width/2, y], [x+width/2, y], [x, y-direction*height]];
}

function fork(x: number, flip: number): Point[] {
  return [[x-15.4, -6*flip], [x-7.7, -19*flip], [x, -6*flip], [x+7.7, -19*flip],
    [x+15.4, -6*flip], [x, 20*flip]];
}

function metaphor(level: number, counted: boolean, palette: { accent:string; neutral:string }): Encoding['polygons'] {
  const marks: Encoding['polygons'] = [];
  const add = (points: Point[], fill = palette.accent) => marks.push({ points, fill });
  const halfDiamond = (counted: boolean) => {
    if (counted) {
      add([[-11.2,-.7],[-.8,-11.5],[-.8,-.7]]);
      add([[.8,-.7],[.8,-11.5],[11.2,-.7]]);
    } else {
      add(triangle(0,-.7,1,22.4,11.2));
    }
    add(triangle(0,.7,-1,22.4,11.2), level === 2 ? palette.neutral : palette.accent);
  };
  if (counted) {
    switch (level) {
      case 1:
        add(triangle(-7.7,6,1),palette.neutral); add(triangle(7.7,6,1),palette.neutral); add(triangle(0,-5.6,-1));
        break;
      case 2:
      case 3:
        halfDiamond(true);
        break;
      case 4:
        add(triangle(0,-.6,1)); add(triangle(-7.7,12,1)); add(triangle(7.7,12,1)); add(triangle(0,1,-1));
        break;
      case 5:
        for (const x of [-7.7,7.7]) { add(triangle(x,-7.2,1)); add(triangle(x,-5.7,-1)); }
        add(triangle(0,5.5,1),palette.neutral); add(triangle(0,7,-1));
        break;
      case 6:
      case 7: {
        const x = level === 7 ? 7.7 : 0;
        add(triangle(x,-7.2,1)); add(triangle(x,-5.7,-1));
        for (const dx of [-7.7,7.7]) { add(triangle(x+dx,5.5,1)); add(triangle(x+dx,7,-1)); }
        if (level === 7) add([[-21.5,6],[-7.2,-17.7],[-.8,-6],[-15.2,17.7]]);
        break;
      }
    }
    return marks;
  }
  switch (level) {
    case 1: add(triangle(0,-6,-1)); break;
    case 2: halfDiamond(false); break;
    case 3: add([[-13.4,0],[0,-13.4],[13.4,0],[0,13.4]]); break;
    case 4: add(triangle(0,12,1,27.5,24)); break;
    case 5: add(fork(0,1)); break;
    case 6: add(fork(0,-1)); break;
    case 7:
      add([[-21.6,6],[-7.3,-18],[-1,-6],[-15.3,18]]);
      add(fork(7.5,-1));
      break;
  }
  return marks;
}

export function materialEncoding(mode: MaterialMode, level: number, palette = { accent:orange, neutral:grey }): Encoding {
  const category = Number.isInteger(level) && level >= 1 && level <= materialLevels.length ? level : 1;
  const data: Encoding = { circles: [], polygons: [], paths: [] };
  const circle = (cx: number, cy: number, r: number, fill = orange, stroke?: string) =>
    data.circles.push({ cx, cy, r, fill, stroke });
  if (mode === 'counted-metaphor' || mode === 'metaphor') {
    data.polygons = metaphor(category, mode === 'counted-metaphor', palette);
  } else if (mode === 'dots') {
    for (const [cx, cy] of dotLayout[category-1]) circle(cx, cy, 4.3);
  } else if (mode === 'hue') {
    circle(0, 0, 15, hues[category-1], '#808080');
  } else if (mode === 'number') {
    circle(0, 0, 15, '#e46c0a');
    data.text = category;
  } else {
    switch (category) {
      case 1: circle(0, 0, 4.3); break;
      case 2: data.paths.push({ d: 'M-6,-12 A15,15 0 1 0 13,11 Z', fill: orange }); break;
      case 3: circle(0, 0, 15); break;
      case 4: data.paths.push({ d: 'M-15,-15H15V9C1,8 -4,19 -15,13Z', fill: orange }); break;
      case 5: data.paths.push({ d: 'M0,-7C-8,-26 -30,-11 0,15C30,-11 8,-26 0,-7Z', fill: orange }); break;
      case 6: {
        circle(0, 0, 15, '#fcd5b5', orange);
        for (const x of [-4.8,4.8]) circle(x, -4.5, 1.55, '#cba993', orange);
        data.paths.push({ d: 'M-8,6 Q0,12 8,6', fill: 'none', stroke: orange });
        break;
      }
      case 7: {
        circle(0, 0, 12);
        for (let i = 0; i < 11; i++) {
          const angle = i * 2*Math.PI/11;
          circle(11.25*Math.cos(angle), 11.25*Math.sin(angle), 4.9);
        }
        break;
      }
    }
  }
  return data;
}
