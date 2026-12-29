type Point=readonly [number,number];
type Fit='none'|'moderate'|'high';
type Energy='none'|'moderate'|'large';
type Line={points:readonly Point[];width:number;color:string};
type Ribbon=Line&{border:string;borderWidth:number};
type Arrow={points:readonly Point[];fill:string;outline:string;outlineWidth:number;stripes:readonly Line[];
  shades?:readonly {offset:number;color:string}[]};
export type MotionReliabilityRecord={ribbon:readonly Point[];direction:'forward'|'reverse';
  arrowTravelRatio:number|null;explainedVelocityFraction:number|null;nonRigidEnergyFraction:number|null};
type Options={frame:Point;ribbonWidth:number;shaftWidth:number;color:string;fitBoundary70?:'moderate'|'high';
  energyThresholds?:Point};
type Display={frame:Point;ribbon:Ribbon;arrows:readonly Arrow[];fitClass:Fit|null;energyClass:Energy|null;
  errorBars:readonly Line[]};
export type MolecularMotionData =
  | {inputKind:'record';record:MotionReliabilityRecord;options:Options}
  | {inputKind:'display-proxy';record:null;display:Display};

const nc='#818181', defaultThresholds=[.25,.75] as const;
const array=(v:unknown):boolean=>Array.isArray(v);
const coord=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=8192;
const pos=(v:unknown):v is number=>coord(v)&&v>0;
const frac=(v:unknown):v is number=>coord(v)&&v>=0&&v<=1;
const maybe=(v:unknown):boolean=>v===null||frac(v);
const point=(v:unknown):v is Point=>array(v)&&(v as Point).length===2&&(v as Point).every(coord);
const points=(v:readonly Point[],min=2)=>array(v)&&v.length>=min&&v.length<=128&&v.every(point);
const color=(v:unknown):v is string=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
const line=(v:Line)=>v&&points(v.points)&&pos(v.width)&&color(v.color);
const lines=(v:readonly Line[])=>array(v)&&v.length<=32&&v.every(line);

function ensure(x:unknown,m:string):asserts x {
  if(!x)throw Error(m);
}

export function motionFitClass(value:number|null,boundary?:'moderate'|'high'):Fit|null {
  ensure(maybe(value),'Explained speed fraction must be between 0 and 1 or unknown.');
  if(value===null)return null;
  if(value>=.9)return 'none';
  if(value===.7)return boundary??null;
  return value>.7?'moderate':'high';
}

export function motionEnergyClass(value:number|null,thresholds:Point=defaultThresholds):Energy|null {
  ensure(maybe(value)&&point(thresholds)&&thresholds.every(frac)&&thresholds[0]<thresholds[1],
    'Invalid nonrigid energy fraction or thresholds.');
  if(value===null)return null;
  return value>=thresholds[1]?'large':value>=thresholds[0]?'moderate':'none';
}

function ribbonStations(points:readonly Point[]) {
  let length=0;
  const segments=points.slice(1).map((b,i)=>{
    const a=points[i]!,dx=b[0]-a[0],dy=b[1]-a[1],step=Math.hypot(dx,dy),start=length;
    ensure(step>0,'Consecutive trajectory points must differ.');
    length+=step;
    return {a,b,start,end:length,nx:-dy/step,ny:dx/step};
  });
  const sample=(fraction:number,offset=0):Point=>{
    const distance=fraction*length;
    const segment=segments.find(s=>s.end>=distance)??segments.at(-1)!;
    const t=(distance-segment.start)/(segment.end-segment.start);
    const {a,b,nx,ny}=segment;
    return [a[0]+(b[0]-a[0])*t+nx*offset,a[1]+(b[1]-a[1])*t+ny*offset];
  };
  return sample;
}

function rawOverlay(path:readonly Point[],travel:number,fit:Fit|null,energy:Energy|null,width:number,ink:string) {
  const at=ribbonStations(path);
  const start=(1-travel)/2,headBase=start+travel*.78,end=start+travel;
  const shaft=Array.from({length:17},(_,i)=>start+(headBase-start)*i/16);
  const half=width/2,head=width*1.15;
  const outline=[...shaft.map(t=>at(t,-half)),at(headBase,-head),at(end),
    at(headBase,head),...shaft.slice().reverse().map(t=>at(t,half))];
  const count=energy==='large'?5:energy==='moderate'?10:0;
  const stripes=Array.from({length:count},(_,i)=>{
    const t=start+travel*(i+.2)/count;
    return {points:[at(t,-head*1.4),at(t,head*1.4)],width:width*.22,color:ink};
  });
  const arrows:Arrow[]=[{points:outline,fill:stripes.length?'#ffffff':ink,
    outline:nc,outlineWidth:width*.09,stripes}];
  const errorBars:Line[]=[];
  if(fit==='moderate'||fit==='high'){
    const offset=width*(fit==='moderate'?1.15:2.1);
    const ts=Array.from({length:12},(_,i)=>start+travel*.76*i/11);
    const z=start+travel*.4;
    for(const path of [ts.map(t=>at(t,-offset)),ts.map(t=>at(t,offset)),[at(z,-offset),at(z,offset)]]){
      errorBars.push({points:path,width:width*.06,color:'#000000'});
    }
  }
  return {arrows,errorBars};
}

export function motionReliabilityGeometry(input:MolecularMotionData) {
  ensure(input?.inputKind==='record'||input?.inputKind==='display-proxy','Invalid input source.');
  const o=input.inputKind==='record'?input.options:input.display;
  ensure(o&&point(o.frame)&&o.frame.every(pos),'Invalid fixed drawing window.');
  const common={inputKind:input.inputKind,frame:o.frame};
  if(input.inputKind==='display-proxy'){
    const {ribbon,arrows,errorBars,fitClass,energyClass}=input.display;
    ensure(input.record===null&&line(ribbon)&&color(ribbon.border)&&pos(ribbon.borderWidth)&&
      [null,'none','moderate','high'].includes(fitClass)&&[null,'none','moderate','large'].includes(energyClass)&&
      array(arrows)&&arrows.length<=2&&arrows.every(a=>a&&points(a.points,3)&&color(a.fill)&&color(a.outline)&&pos(a.outlineWidth)&&
        lines(a.stripes)&&(!a.shades||array(a.shades)&&a.shades.length<=6&&a.shades.length>=2&&
          a.shades.every((s,i)=>frac(s.offset)&&color(s.color)&&(i===0||s.offset>a.shades![i-1]!.offset))))&&lines(errorBars),
    'Invalid source arrow, trajectory or reliability mark.');
    return {...common,ribbon,arrows,errorBars,fitClass,energyClass,travelUnknown:true,fitAmbiguous:false};
  }
  const {record:r,options}=input;
  ensure(r&&points(r.ribbon)&&(r.direction==='forward'||r.direction==='reverse')&&
    maybe(r.arrowTravelRatio)&&maybe(r.explainedVelocityFraction)&&maybe(r.nonRigidEnergyFraction),
  'Invalid trajectory, direction or reliability fraction.');
  ensure(pos(options.ribbonWidth)&&pos(options.shaftWidth)&&color(options.color)&&
    (!options.fitBoundary70||options.fitBoundary70==='moderate'||options.fitBoundary70==='high'),
  'Invalid trajectory or arrow style.');
  const fitClass=motionFitClass(r.explainedVelocityFraction,options.fitBoundary70);
  const energyClass=motionEnergyClass(r.nonRigidEnergyFraction,options.energyThresholds);
  const ribbon:Ribbon={points:r.ribbon,width:options.ribbonWidth,border:nc,
    borderWidth:Math.max(1,options.ribbonWidth*.2),color:'#91d987'};
  const path=r.direction==='reverse'?r.ribbon.slice().reverse():r.ribbon;
  const travel=r.arrowTravelRatio;
  const overlay=travel===null||travel===0?{arrows:[],errorBars:[]}:
    rawOverlay(path,travel,fitClass,energyClass,options.shaftWidth,options.color);
  return {...common,ribbon,...overlay,fitClass,energyClass,travelUnknown:travel===null,
    fitAmbiguous:r.explainedVelocityFraction===.7&&!options.fitBoundary70};
}
