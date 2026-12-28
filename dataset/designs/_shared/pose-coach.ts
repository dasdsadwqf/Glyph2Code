type Point = [number,number];
type Base = { frame:Point;center:Point;radius:number;ink:string };
export type PoseProfile = Base & {
  kind:'profile'; joint:'wrist' | 'knee' | 'foot'; side:'left' | 'right';
  offset:Point; strike:'fore' | 'mid' | 'rear';
  marker:Point; theme:'outlined' | 'solid'; surface:string;
};
export type PoseMetric = 'landing' | 'kneeLift' | 'oscillation' | 'contact' | 'coordination'
  | 'core' | 'lean' | 'elbow' | 'shoulder' | 'extension';
export type PoseSuggestion = Base & {
  kind:'suggestion'; variant:'marker' | 'dot' | 'custom'; metric:PoseMetric; severity:number;
  focus?:Point; broadRing:boolean; sourceMetric:PoseMetric;
};
export type PoseCoach = PoseProfile | PoseSuggestion;

export function profilePoint(data: PoseProfile): Point {
  return [data.center[0]+data.offset[0]*data.radius,data.center[1]+data.offset[1]*data.radius];
}

export function footStack(data: PoseProfile) {
  const index = ['fore','mid','rear'].indexOf(data.strike);
  return [-1,0,1].map((offset,i)=>({ offset,emphasis:index===i }));
}

export function suggestionRadius(radius:number,severity:number) {
  return radius*Math.max(0,severity);
}

const anchors: Record<PoseMetric,Point> = {
  landing:[.46,.48],kneeLift:[.27,.22],oscillation:[.04,-.04],contact:[.30,.61],coordination:[.31,-.14],
  core:[.09,.02],lean:[.11,-.20],elbow:[-.06,-.25],shoulder:[.14,-.35],extension:[.01,.27],
};

const metricCategory: Record<PoseMetric,'position'|'temporal'|'angle'> = {
  landing:'position',kneeLift:'position',oscillation:'position',contact:'temporal',coordination:'temporal',
  core:'angle',lean:'angle',elbow:'angle',shoulder:'angle',extension:'angle',
};
const categoryColor = { position:'#2c9f2c',temporal:'#ff7e0d',angle:'#829bff' };

export function suggestionInk(data:PoseSuggestion) {
  const category=metricCategory[data.metric];
  return data.variant==='custom' || category===metricCategory[data.sourceMetric] ? data.ink : categoryColor[category];
}

export function suggestionFocus(data:PoseSuggestion): Point {
  const [x,y] = anchors[data.metric];
  return [x+(data.focus?.[0] ?? 0),y+(data.focus?.[1] ?? 0)];
}

export function arrowPath(points:Point[],width:number) {
  const tip = points[points.length-1];
  const prev = points[points.length-2];
  const dx=tip[0]-prev[0],dy=tip[1]-prev[1],dist=Math.hypot(dx,dy);
  const ux=dx/dist,uy=dy/dist;
  const length=Math.min(.25,dist*.72),spread=width*.96;
  const base:Point = [tip[0]-ux*length,tip[1]-uy*length];
  const line = [...points.slice(0,-1),base];
  const rim = [ [base[0]-uy*spread,base[1]+ux*spread],tip,[base[0]+uy*spread,base[1]-ux*spread] ];
  return { line:line.map(p=>p.join(',')).join(' '),tip:rim.map(p=>p.join(',')).join(' '),width };
}

export function suggestionArrows(metric:PoseMetric) {
  const arrows = {
    landing:[arrowPath([[.30,.59],[-.34,.59]],.13)],
    kneeLift:[arrowPath([[.22,.26],[.80,-.10]],.19)],
    core:[arrowPath([[.03,.03],[.30,-.50]],.10),arrowPath([[.03,.03],[.59,.30]],.11)],
    lean:[arrowPath([[-.08,.01],[.27,-.69]],.20)],
    elbow:[arrowPath([[-.09,-.25],[.38,-.60]],.11),arrowPath([[-.10,-.25],[.26,.19]],.11)],
    shoulder:[arrowPath([[.10,-.36],[-.55,.10]],.21)],
    extension:[arrowPath([[.19,-.10],[-.02,.29],[-.58,.36]],.13),arrowPath([[-.02,.29],[.19,-.10]],.13)],
    oscillation:[], contact:[], coordination:[],
  };
  return arrows[metric];
}

export function oscillationPath() {
  return 'M'+Array.from({length:65},(_,i) => {
    const t=i/64;
    return [1.52*t-.76,.14*Math.cos(t*8*Math.PI)+.02].join(',');
  }).join(' L');
}
