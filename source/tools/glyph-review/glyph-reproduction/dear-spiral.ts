import style from './dear-spiral-style.json' with { type: 'json' };

type Pair = [number, number];

export interface DearSpiral {
  frame: Pair;
  center: Pair;
  scale: Pair;
  rotation: number;
  turns: number;
  radialScale: number;
  thickness: number;
  ink: string;
}

const bands = 7;
const shadeStep = 9;

export function spiralRadiusAt(t: number) {
  const angle = style.start+style.sweep*t;
  const s = Math.sin(angle), c = Math.cos(angle), s2 = Math.sin(2*angle), c2 = Math.cos(2*angle);
  const basis = [1,t,t*t,t**3,t**4,s,c,s2,c2,t*s,t*c,t*s2,t*c2];
  return basis.reduce((sum,value,i)=>sum+value*style.radius[i]!,0);
}

export function spiralHalfWidth(t: number) {
  const i = Math.max(1,style.widthProfile.findIndex(([position]) => position!>=t));
  const [lo,a] = style.widthProfile[i-1]!;
  const [hi,b] = style.widthProfile[i]!;
  return a!+(b!-a!)*(t-lo!)/(hi!-lo!);
}

export function spiralPaths(data: DearSpiral) {
  const turn = Math.max(.25,Math.min(5,Number(data.turns)||.25));
  const growth = Math.max(0,Number(data.radialScale)||0);
  const thickness = Math.max(0,Number(data.thickness)||0);
  const angle = data.rotation*Math.PI/180;
  const cs = Math.cos(angle), sn = Math.sin(angle);
  const rgb = data.ink.match(/^#[0-9a-f]{6}$/i) ? [1,3,5].map(i => Number.parseInt(data.ink.slice(i,i+2),16)) : [48,144,197];
  const points = Array.from({ length:style.samples }, (_,i):Pair => {
    const t = i/(style.samples-1);
    const a = style.start+2*Math.PI*turn*t;
    const r = spiralRadiusAt(t)*growth;
    return [r*Math.cos(a),r*Math.sin(a)];
  });
  const tangents = points.map((_,i):Pair => {
    const a = points[Math.max(0,i-1)]!, b = points[Math.min(points.length-1,i+1)]!;
    const dx = b[0]-a[0], dy = b[1]-a[1];
    const length = Math.max(.001,Math.hypot(dx,dy));
    return [dx/length,dy/length];
  });
  const rails = Array.from({ length:bands+1 }, (_,band)=>points.map(([x,y],i) => {
    const [dx,dy] = tangents[i]!;
    const offset = (2*band/bands-1)*thickness*spiralHalfWidth(i/(points.length-1));
    const u = x-dy*offset, v = y+dx*offset;
    const px = data.center[0]+(u*cs-v*sn)*data.scale[0];
    const py = data.center[1]+(u*sn+v*cs)*data.scale[1];
    return `${px.toFixed(3)},${py.toFixed(3)}`;
  }));
  const outline = [...rails[1]!,...rails[bands-1]!.slice().reverse()];
  const surfaces = [{ path:`M${outline.join('L')}Z`,fill:`rgb(${rgb.join(', ')})` }];
  for (let band=0; band<bands; band++) {
    const cross = (2*band+1)/bands-1;
    for (let begin=0; begin<points.length-1; begin+=shadeStep) {
      const end = Math.min(begin+shadeStep,points.length-1);
      const [dx,dy] = tangents[Math.round((begin+end)/2)]!;
      const lit = cross*(dy*sn-dx*cs);
      const bevel = Math.max(0,Math.abs(cross)-.18);
      const levels = [rgb[0]!+43*bevel+14*lit, rgb[1]!+93*lit+4, rgb[2]!+110*lit+7];
      const color = levels.map(v=>Math.round(Math.min(255,Math.max(0,v))));
      const vertices = [...rails[band]!.slice(begin,end+1),...rails[band+1]!.slice(begin,end+1).reverse()];
      surfaces.push({ path:`M${vertices.join('L')}Z`,fill:`rgb(${color.join(', ')})` });
    }
  }
  return surfaces;
}
