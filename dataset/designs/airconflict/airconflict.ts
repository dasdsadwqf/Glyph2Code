import { annularPath, polar } from '../_shared/smartadp.ts';
import { nativeAirRocRange, nativeAirSelectionEdge, nativeAirSelectionFill } from './airconflict-native-raster.ts';
import { airPublicationSelectionRects, type AirPublicationSelection, type AirPublicationSelectionRect } from './airconflict-publication-selection.ts';
type P = [number,number];
export interface AirZone { interval:P; color:string; opacity:number; strokeWidth:number; pattern?:'grid'|'checker'|'woven'|'brick'|'blocks';radiusRatio?:number }
export interface AirUnit {
 mode:'initial'|'composite'|'simple'; center:P; radius:number; aspect:number; innerRatio:number;
 levelAngle:number|null; heading:number|null; headingLength:number|null; rocRange:P|null; currentROC:number|null;
 rocConflicts:AirZone[]|null; hssConflicts:AirZone[]|null; selected:boolean|null;
 selectionMode:'checker'|'dots'|'solid'|'woven'|'blocks'; selectionCell:number; selectionOffset:P; selectionColor:string; selectionOpacity:number;
 initialFill:string; hssRadiusRatio:number; ringWidth:number; headingWidth:number; rocWidth:number; rocOutlineWidth:number;
 publicationSelection?:AirPublicationSelection;
 palette:{outer:string;inner:string;heading:string;roc:string;background:string}; indicatorOffset?:P; rocOutlineArc?:P; rtilAngle?:number;
}
export interface AirRecord {heading:number|null;speed:number|null;rtilAngle:number|null;rocRange:P|null;currentROC:number|null;rocConflicts:AirZone[]|null;hssConflicts:AirZone[]|null;selected:boolean|null}
export interface AirMapping {headingZero:number;rocDegreesPerUnit:number;speedPixelsPerUnit:number}
export interface AirData {inputKind:'display-estimate'|'aircraft-data';frame:P;rotation:number;empty:boolean;glyphs:AirUnit[];records:AirRecord[]|null;mapping:AirMapping|null;statistics:any;reference?:[number,number,number,number];atlasSize?:P;sourceEvidence?:any}
interface Paint {fill:string;stroke:string;strokeWidth:number;opacity:number;role:string;publicationRects?:AirPublicationSelectionRect[];pattern?:{kind:'checker'|'dots'|'grid'|'woven'|'brick'|'blocks';color:string;cell:number;offset:P}}
export type AirShape = Paint & ({kind:'circle';cx:number;cy:number;r:number}|{kind:'path';d:string}|{kind:'line';x1:number;y1:number;x2:number;y2:number});
const finite=(n:number)=>{if(typeof n!=='number'||!Number.isFinite(n))throw Error('Use a finite number or null for unknown');};
const pair=(p:P)=>{if(!Array.isArray(p)||p.length!==2)throw Error('Provide a two-dimensional value');p.forEach(finite);};
const color=(c:string)=>{if(!/^#[\da-f]{6}$/i.test(c))throw Error('Colors must use #RRGGBB');};
function range(p:P,angular=false){pair(p);if(p[1]<p[0]||angular&&p[1]-p[0]>360)throw Error('Intervals must increase and span at most 360 degrees. Unwrap angles crossing zero');}
function zones(z:AirZone[]|null,angular:boolean){if(z===null)return;if(!Array.isArray(z))throw Error('Conflict zones must be an array or null');for(const q of z){range(q.interval,angular);if(q.radiusRatio!==undefined){finite(q.radiusRatio);if(q.radiusRatio<=0)throw Error('Conflict zone radius ratio must be positive');}color(q.color);finite(q.opacity);finite(q.strokeWidth);if(q.opacity<0||q.opacity>1||q.strokeWidth<0||q.pattern!==undefined&&!['grid','checker','woven','brick','blocks'].includes(q.pattern))throw Error('Invalid conflict zone opacity, stroke width or pattern');}}
function mappingValid(m:AirMapping|null){if(!m)throw Error('Specify heading origin, climb rate angle gain and speed length gain');for(const v of [m.headingZero,m.rocDegreesPerUnit,m.speedPixelsPerUnit])finite(v);if(m.rocDegreesPerUnit<=0||m.speedPixelsPerUnit<=0)throw Error('Climb rate and speed gains must be positive');}
function validate(d:AirData){
 if(!d||!['display-estimate','aircraft-data'].includes(d.inputKind))throw Error('Invalid air conflict input mode');pair(d.frame);finite(d.rotation);if(d.frame.some(v=>v<=0)||typeof d.empty!=='boolean'||!Array.isArray(d.glyphs))throw Error('Invalid canvas, empty state or layout');
 for(const u of d.glyphs){pair(u.center);pair(u.selectionOffset);if(u.indicatorOffset)pair(u.indicatorOffset);if(!['initial','composite','simple'].includes(u.mode)||!['checker','dots','solid','woven','blocks'].includes(u.selectionMode))throw Error('Invalid aircraft display mode or selection pattern');
  for(const v of[u.radius,u.aspect,u.innerRatio,u.selectionCell,u.hssRadiusRatio,u.ringWidth,u.headingWidth,u.rocWidth,u.rocOutlineWidth,u.selectionOpacity])finite(v);
  if(u.radius<=0||u.aspect<=0||u.innerRatio<=0||u.innerRatio>=1||u.selectionCell<=0||u.hssRadiusRatio<=0||[u.ringWidth,u.headingWidth,u.rocWidth,u.rocOutlineWidth].some(v=>v<0)||u.selectionOpacity<0||u.selectionOpacity>1)throw Error('Invalid circle, ratio, pattern or stroke width');
  for(const v of[u.levelAngle,u.heading,u.headingLength,u.currentROC])if(v!==null)finite(v);if(u.headingLength!==null&&u.headingLength<0)throw Error('Heading length cannot be negative');if(u.rocRange!==null)range(u.rocRange,true);if(u.rocOutlineArc)range(u.rocOutlineArc,true);if(u.rtilAngle!==undefined)finite(u.rtilAngle);zones(u.rocConflicts,true);zones(u.hssConflicts,true);if(u.selected!==null&&typeof u.selected!=='boolean')throw Error('Selection must be Boolean or null');for(const c of[...Object.values(u.palette),u.selectionColor])color(c);if(u.initialFill!=='none')color(u.initialFill);
 }
 if(d.inputKind==='aircraft-data')mappingValid(d.mapping);
}
function derive(d:AirData,records:AirRecord[]|null,m:AirMapping){
 mappingValid(m);if(records!==null&&!Array.isArray(records))throw Error('Aircraft records must form an array or be null');if(records!==null&&records.length&&records.length!==d.glyphs.length)throw Error('Each record requires an explicit layout and the number of records must match glyphs');
 const units=d.glyphs.map(u=>({...u}));if(records===null){for(const u of units){u.levelAngle=u.heading=u.headingLength=u.currentROC=null;u.rocRange=u.rocConflicts=u.hssConflicts=null;u.selected=null;u.rtilAngle=undefined;u.rocOutlineArc=undefined;}return{units,empty:false,unknown:true,statistics:{inputRows:null,physicalModel:'explicit-linear-display-calibration'}};}
 if(!records.length)return{units:[]as AirUnit[],empty:true,unknown:false,statistics:{inputRows:0,physicalModel:'explicit-linear-display-calibration'}};
 for(let i=0;i<records.length;i++){const r=records[i]!,u=units[i]!;if(!r||typeof r!=='object')throw Error('Invalid aircraft record format');for(const v of[r.heading,r.speed,r.rtilAngle,r.currentROC])if(v!==null)finite(v);if(r.speed!==null&&r.speed<0)throw Error('Speed cannot be negative');if(r.rocRange!==null)range(r.rocRange);zones(r.rocConflicts,false);zones(r.hssConflicts,true);if(r.selected!==null&&typeof r.selected!=='boolean')throw Error('Selection must be Boolean or null');
  u.levelAngle=r.rtilAngle===null?null:r.rtilAngle-90;u.rtilAngle=r.rtilAngle??undefined;u.rocOutlineArc=undefined;u.heading=r.heading===null?null:r.heading+m.headingZero;u.headingLength=u.mode==='initial'?(r.speed===null?null:r.speed*m.speedPixelsPerUnit/u.radius):1;u.rocRange=r.rocRange===null?null:r.rocRange.map(v=>v*m.rocDegreesPerUnit)as P;u.currentROC=r.currentROC===null?null:r.currentROC*m.rocDegreesPerUnit;u.rocConflicts=r.rocConflicts===null?null:r.rocConflicts.map(q=>({...q,interval:q.interval.map(v=>v*m.rocDegreesPerUnit)as P}));u.hssConflicts=r.hssConflicts===null?null:r.hssConflicts.map(q=>({...q,interval:q.interval.map(v=>v+m.headingZero)as P}));u.selected=r.selected;
 }
 return{units,empty:false,unknown:false,statistics:{inputRows:records.length,physicalModel:'explicit-linear-display-calibration',headingZero:m.headingZero,rocDegreesPerUnit:m.rocDegreesPerUnit,speedPixelsPerUnit:m.speedPixelsPerUnit}};
}
function sector(radius:number,start:number,end:number,center:P=[0,0]){if(end<=start)return'';if(end-start===360)return annularPath(...center,radius,0,start,start+180)+' '+annularPath(...center,radius,0,start+180,end);return annularPath(...center,radius,0,start,end);}
export function airGeometry(d:AirData){
 validate(d);const raw=d.inputKind==='aircraft-data'?derive(d,d.records,d.mapping!):null,source=raw?.units??d.glyphs,empty=raw?raw.empty:d.empty,units:{center:P;aspect:number;shapes:AirShape[];unknown:boolean}[]=[],support:P[]=[];let unknown=!!raw?.unknown;
 if(!empty)for(const u of source){const publication=d.inputKind==='display-estimate'?u.publicationSelection:undefined;
  const native=publication?.sampling==='native-grid', angle=(degrees:number)=>degrees*Math.PI/180;
  const shapes:AirShape[]=[],r=u.radius,inner=r*u.innerRatio,rot=d.rotation,o=u.indicatorOffset??[0,0],points:P[]=[];let missing=!!raw?.unknown;
  const layout={center:u.center,aspect:u.aspect,radius:inner};
  const paint=(role:string,fill='none',stroke='none',strokeWidth=0,opacity=1):Paint=>({role,fill,stroke,strokeWidth,opacity});
  const circle=(radius:number,role:string,fill:string,stroke:string,width:number)=>{shapes.push({kind:'circle',cx:0,cy:0,r:radius,...paint(role,fill,stroke,width)});points.push([-radius-width,-radius-width],[radius+width,radius+width]);};
  const arc=(radius:number,start:number,end:number,role:string,fill:string,stroke='none',width=0,opacity=1,pattern?:Paint['pattern'],center:P=[0,0])=>{const path=sector(radius,start+rot,end+rot,center);if(!path)return;shapes.push({kind:'path',d:path,...paint(role,fill,stroke,width,opacity),pattern});for(let i=0;i<=120;i++){const p=polar(...center,radius,start+rot+(end-start)*i/120);points.push([p.x-width,p.y-width],[p.x+width,p.y+width]);}points.push(center);};
  const line=(start:number,end:number,angle:number,role:string,stroke:string,width:number,center:P=[0,0])=>{const a=polar(...center,start,angle+rot),b=polar(...center,end,angle+rot);shapes.push({kind:'line',x1:a.x,y1:a.y,x2:b.x,y2:b.y,...paint(role,'none',stroke,width)});points.push([a.x-width,a.y-width],[a.x+width,a.y+width],[b.x-width,b.y-width],[b.x+width,b.y+width]);};
  if(u.mode==='simple')circle(r,'simple',u.palette.background,u.palette.inner,u.ringWidth);
  else{
   circle(r,'outer',u.mode==='initial'?u.initialFill:u.palette.background,'none',0);
   if(u.hssConflicts===null)missing=true;else for(const z of u.hssConflicts.filter(z=>u.mode!=='initial'||!z.pattern))arc(r*(z.radiusRatio??u.hssRadiusRatio),z.interval[0],z.interval[1],'hss',z.color,z.strokeWidth?z.color:'none',z.strokeWidth,z.opacity,z.pattern?{kind:z.pattern,color:z.color,cell:u.selectionCell,offset:u.selectionOffset}:undefined,o);
   if(u.mode==='initial'){if(u.selected)circle(r,'selected-body',u.selectionColor,'none',0);circle(r,'initial-rim','none',u.palette.inner,u.ringWidth);for(const z of u.hssConflicts??[])if(z.pattern)arc(r*(z.radiusRatio??u.hssRadiusRatio),z.interval[0],z.interval[1],'hss',z.color,z.strokeWidth?z.color:'none',z.strokeWidth,z.opacity,{kind:z.pattern,color:z.color,cell:u.selectionCell,offset:u.selectionOffset},o);}else circle(r,'outer-rim','none',u.palette.outer,u.ringWidth);
   if(u.heading===null||u.headingLength===null)missing=true;else line(0,r*u.headingLength,u.heading,'heading',u.palette.heading,u.headingWidth,o);
   if(u.mode==='composite'){
    circle(inner,'inner',u.palette.background,'none',0);
    let selectionAngle:number|undefined;
    if(u.selected===null)missing=true;
    else if(u.selected){
     if(u.levelAngle===null)missing=true;
     else{
      selectionAngle=u.rtilAngle??u.levelAngle+90;
      const pattern=publication===undefined&&u.selectionMode!=='solid'?{kind:u.selectionMode,color:u.selectionColor,cell:u.selectionCell,offset:u.selectionOffset}:undefined;
      arc(inner,selectionAngle,selectionAngle+180,'selection',u.selectionColor,'none',0,u.selectionOpacity,pattern);
      if(publication)shapes[shapes.length-1]!.publicationRects=(native?nativeAirSelectionFill(publication,layout):undefined)??airPublicationSelectionRects(publication,inner);
     }
    }
    circle(inner,'inner-rim','none',u.palette.inner,u.ringWidth);
    if(publication&&selectionAngle!==undefined){
     line(-inner,inner,selectionAngle,'selection-edge',u.palette.inner,u.ringWidth);
     if(native)shapes[shapes.length-1]!.publicationRects=nativeAirSelectionEdge(layout,angle(selectionAngle+rot),u.ringWidth);
    }
    if(u.levelAngle===null||u.rocRange===null)missing=true;else{
     if(u.rocConflicts===null)missing=true;else for(const z of u.rocConflicts)arc(inner,u.levelAngle+z.interval[0],u.levelAngle+z.interval[1],'roc-conflict',z.color,z.strokeWidth?z.color:'none',z.strokeWidth,z.opacity);
     if(u.rocOutlineArc){const start=u.levelAngle+u.rocOutlineArc[0]+rot,end=u.levelAngle+u.rocOutlineArc[1]+rot,a=polar(0,0,inner,start),b=polar(0,0,inner,end);shapes.push({kind:'path',d:end-start===360?(()=>{const m=polar(0,0,inner,start+180);return`M${a.x} ${a.y} A${inner} ${inner} 0 0 1 ${m.x} ${m.y} A${inner} ${inner} 0 0 1 ${b.x} ${b.y}`;})():`M${a.x} ${a.y} A${inner} ${inner} 0 ${end-start>180?1:0} 1 ${b.x} ${b.y}`,...paint('roc-rim','none',u.palette.outer,u.rocOutlineWidth)});for(const v of u.rocRange)line(0,inner,u.levelAngle+v,'roc-range',u.palette.outer,u.rocOutlineWidth);for(let i=0;i<=120;i++){const p=polar(0,0,inner,start+(end-start)*i/120);points.push([p.x,p.y]);}}else{
      const start=u.levelAngle+u.rocRange[0],end=u.levelAngle+u.rocRange[1];
      arc(inner,start,end,'roc-range','none',u.palette.outer,u.rocOutlineWidth);
      if(native&&selectionAngle!==undefined&&end>start){
       shapes[shapes.length-1]!.publicationRects=nativeAirRocRange(layout,angle(start+rot),angle(end+rot),u.rocOutlineWidth);
      }
     }
     line(0,inner,u.levelAngle,'level-flight',u.palette.outer,u.rocOutlineWidth);
    }
    if(u.currentROC===null||u.levelAngle===null)missing=true;else line(0,inner,u.levelAngle+u.currentROC,'current-roc',u.palette.roc,u.rocWidth);
   }else if(u.selected===null)missing=true;
  }
  for(const p of points){const v:P=[u.center[0]+p[0],u.center[1]+p[1]*u.aspect];v.forEach(finite);support.push(v);}if(missing){support.push([u.center[0]-8,u.center[1]-12],[u.center[0]+8,u.center[1]+8]);unknown=true;}units.push({center:[...u.center],aspect:u.aspect,shapes,unknown:missing});
 }
 let left=0,top=0,right=d.frame[0],bottom=d.frame[1];for(const p of support){left=Math.min(left,Math.floor(p[0]-1));top=Math.min(top,Math.floor(p[1]-1));right=Math.max(right,Math.ceil(p[0]+1));bottom=Math.max(bottom,Math.ceil(p[1]+1));}const bounds:[number,number,number,number]=[left,top,right-left,bottom-top];return{units,bounds,viewBox:bounds.join(' '),status:empty?'empty':unknown?'unknown':'ready',statistics:raw?.statistics??d.statistics};
}
export function airFromRecords(base:AirData,records:AirRecord[]|null,mapping:AirMapping):AirData{validate(base);const d=structuredClone(base);for(const unit of d.glyphs)delete unit.publicationSelection;const v=derive(d,records,mapping);d.inputKind='aircraft-data';d.records=records===null?null:structuredClone(records);d.mapping=structuredClone(mapping);d.glyphs=v.empty?d.glyphs:v.units;d.empty=v.empty;d.statistics=v.statistics;airGeometry(d);return d;}
