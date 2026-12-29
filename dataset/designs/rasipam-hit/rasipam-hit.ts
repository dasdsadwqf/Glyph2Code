import {annularPath, polar} from '../_shared/smartadp.ts';

const opacityBands = {'at-most-20':26/255, '20-to-50':77/255, '50-to-99':178/255, '100':1, unknown:null} as const;
export type RasipamFrequencyBand = keyof typeof opacityBands;
type Point = readonly [number,number];
type Segment = readonly [Point,Point];
type CourtRow = readonly [Point,Point,Point];
type Box = {x:number; y:number; width:number; height:number};
type SecondaryIndex = 0|1|2|3;
type Frequencies = {position:RasipamFrequencyBand; technique:RasipamFrequencyBand; secondary:RasipamFrequencyBand};
type CommonHit = {technique:string|null; frequencies:Frequencies};
type Badminton = CommonHit & {sport:'badminton'; courtCell:{row:0|1|2; column:0|1}|null; heightLevel:1|2|3|4|null};
type Tennis = CommonHit & {sport:'tennis'; courtRegion:Box|null; poseSector:SecondaryIndex|null};
export type RasipamHitRecord = Badminton | Tennis;

type CommonLayout = {frame:Point; techniqueAt:Point; techniqueSize:number; courtWidth:number};
type BadmintonLayout = CommonLayout & {
  rows:readonly [CourtRow,CourtRow,CourtRow]; railEnds:readonly [Segment,Segment,Segment];
  cup:{x:number;top:number;width:number;wall:number;depth:number;strokeWidth:number}; heights:readonly [Box,Box,Box,Box];
};
type TennisLayout = CommonLayout & {
  netBox:Box; sideRails:readonly [number,number]; divideY:number; lowerMidX:number;
  baselineExtension:number; center:Point; inner:number; outer:number; arcGap:number; outlineWidth:number;
};
type SourceLine = {role:'position'|'technique'|'secondary'; points:Segment; width:number; color:string};
type SourceInput = {inputKind:'source'; context:readonly SourceLine[]; sourceEvidence?:unknown} &
  ({sport:'badminton'; record:Badminton; layout:BadmintonLayout} | {sport:'tennis'; record:Tennis; layout:TennisLayout});
export type RasipamHitInput = SourceInput | {inputKind:'record'; record:RasipamHitRecord};

const badmintonLayout:BadmintonLayout = {
  frame:[227,216], techniqueAt:[107,181], techniqueSize:32, courtWidth:3.6,
  rows:[[[27,31],[107,17.5],[187,31]],[[38,65.4],[107,57.3],[176.3,65.4]],[[50.5,102.1],[107,98.1],[163.3,102.1]]],
  railEnds:[[[23,20],[64,140]],[[107,5],[107,141]],[[191,20],[150,140]]],
  cup:{x:64,top:147.3,width:85.5,wall:15,depth:59.5,strokeWidth:3.65},
  heights:[{x:212,y:4,width:11,height:47},{x:212,y:56,width:11,height:47},
    {x:212,y:108.7,width:11,height:47},{x:212,y:161,width:11,height:47}],
};
const tennisLayout:TennisLayout = {
  frame:[213,223], techniqueAt:[106.7,174], techniqueSize:42, courtWidth:3.05,
  netBox:{x:59,y:27.5,width:97.5,height:106.5}, sideRails:[68.45,147.0], divideY:81.4, lowerMidX:107.7,
  baselineExtension:10.6, center:[107.5,112.1], inner:87.4, outer:101, arcGap:1.65, outlineWidth:3.25,
};

export function rasipamFrequencyOpacity(value:RasipamFrequencyBand):number|null {
  if (typeof value!=='string' || !Object.hasOwn(opacityBands,value)) throw Error('Unknown frequency level');
  return opacityBands[value];
}

function geometryValue(value:unknown):number {
  if (typeof value!=='number' || !Number.isFinite(value) || Math.abs(value)>1e5) throw Error('Invalid display coordinates');
  return value;
}

function positive(value:unknown):number {
  const n=geometryValue(value);
  if (!(n>0)) throw Error('Display dimensions must be positive');
  return n;
}

function point(value:Point):Point {
  if (!Array.isArray(value)||value.length!==2) throw Error('Supply a numeric coordinate pair');
  return [geometryValue(value[0]),geometryValue(value[1])];
}

function bounds(value:Box):Box {
  if (!value) throw Error('Missing rectangle bounds');
  return {x:geometryValue(value.x), y:geometryValue(value.y), width:positive(value.width), height:positive(value.height)};
}

function hitRecord(value:RasipamHitRecord):RasipamHitRecord {
  if (!value || (value.sport!=='badminton' && value.sport!=='tennis')) throw Error('Invalid racquet sport');
  if (value.technique!==null && (typeof value.technique!=='string'||!value.technique.trim()||value.technique.length>32)) {
    throw Error('Invalid stroke technique abbreviation');
  }
  const {position, technique, secondary}=value.frequencies??{} as Partial<Frequencies>;
  for (const band of [position,technique,secondary]) rasipamFrequencyOpacity(band as RasipamFrequencyBand);
  const frequencies={...value.frequencies};
  if (value.sport==='badminton') {
    const cell=value.courtCell;
    if (cell!==null && (!cell || ![0,1,2].includes(cell.row)||![0,1].includes(cell.column))) throw Error('Invalid badminton court position');
    if (value.heightLevel!==null && ![1,2,3,4].includes(value.heightLevel)) throw Error('Invalid hit height level');
    return {...value, frequencies, courtCell:cell===null?null:{...cell}};
  }
  if (value.poseSector!==null && ![0,1,2,3].includes(value.poseSector)) throw Error('Invalid stroke stance region');
  const region=value.courtRegion;
  if (region!==null && (!region || ![region.x,region.y,region.width,region.height].every(Number.isFinite) ||
      region.x<0 || region.y<0 || region.width<=0 || region.height<=0 ||
      region.x+region.width>1+1e-12 || region.y+region.height>1+1e-12)) throw Error('Invalid tennis landing zone');
  return {...value, frequencies,courtRegion:region===null?null:{...region}};
}

function sourceContext(lines:readonly SourceLine[]):SourceLine[] {
  if (!Array.isArray(lines)||lines.length>16) throw Error('Invalid published annotation leader');
  return lines.map((line:SourceLine) => {
    if (!['position','technique','secondary'].includes(line.role)||!/^#[a-f\d]{6}$/i.test(line.color)||line.points?.length!==2) {
      throw Error('Invalid published annotation leader');
    }
    return {role:line.role,points:[point(line.points[0]),point(line.points[1])],width:positive(line.width),color:line.color};
  });
}

function badmintonGeometry(record:Badminton, layout:BadmintonLayout) {
  if (layout.rows?.length!==3 || layout.railEnds?.length!==3 || layout.heights?.length!==4) throw Error('Invalid badminton court layer');
  const rows=layout.rows.map(row=>row.map(point));
  const rails=layout.railEnds.map(rail=>rail.map(point));
  if (rows.some(row=>row.length!==3)||rails.some(rail=>rail.length!==2)) throw Error('Invalid badminton court layer');
  rows.push(rails.map(rail=>rail[1]!));
  const {x,top,width,wall,depth,strokeWidth}=layout.cup;
  const bottom=geometryValue(top)+positive(depth);
  const end=geometryValue(x)+positive(width);
  const curveTop=top+positive(wall);
  const cup=`M ${x} ${top} H ${end} V ${curveTop} C ${end} ${bottom-.27*depth} ${x+.77*width} ${bottom} ${x+width/2} ${bottom}`+
    ` C ${x+.23*width} ${bottom} ${x} ${bottom-.27*depth} ${x} ${curveTop} Z`;
  const cell=record.courtCell;
  const selected=cell ? [rows[cell.row]![cell.column]!,rows[cell.row]![cell.column+1]!,
    rows[cell.row+1]![cell.column+1]!,rows[cell.row+1]![cell.column]!] : null;
  const positionOpacity=rasipamFrequencyOpacity(record.frequencies.position);
  const count=record.heightLevel;
  return {
    color:'#f7931e', outer:null,
    court:{paths:[...rails,...rows.slice(0,3)], width:positive(layout.courtWidth),
      selection:selected && positionOpacity!==null?{points:selected,opacity:positionOpacity}:null},
    technique:{text:record.technique, at:point(layout.techniqueAt), size:positive(layout.techniqueSize),
      opacity:rasipamFrequencyOpacity(record.frequencies.technique), cup:{d:cup,width:positive(strokeWidth)}},
    secondary:{kind:'height' as const,opacity:rasipamFrequencyOpacity(record.frequencies.secondary),
      markers:layout.heights.map((region,index)=>({...bounds(region),selected:count!==null && index>=4-count}))},
  };
}

function tennisGeometry(record:Tennis, layout:TennisLayout) {
  const box=bounds(layout.netBox), y1=box.y+box.height, x1=box.x+box.width;
  const [rail0,rail1]=point(layout.sideRails), divide=geometryValue(layout.divideY), mid=geometryValue(layout.lowerMidX);
  if (!(box.x<rail0 && rail0<mid && mid<rail1 && rail1<x1 && divide>box.y && divide<y1)) throw Error('Invalid tennis court layer');
  const margin=positive(layout.baselineExtension);
  const paths:Point[][]=[[[box.x,y1],[box.x,box.y],[x1,box.y],[x1,y1]],
    [[rail0,y1],[rail0,box.y]],[[rail1,y1],[rail1,box.y]],[[rail0,divide],[rail1,divide]],[[mid,divide],[mid,y1]],
    [[box.x-margin,y1],[x1+margin,y1]]];
  const region=record.courtRegion;
  const p=(u:number,v:number):Point=>[rail0+u*(rail1-rail0),box.y+v*(y1-box.y)];
  const selected=region?[p(region.x,region.y),p(region.x+region.width,region.y),
    p(region.x+region.width,region.y+region.height),p(region.x,region.y+region.height)]:null;
  const opacity=rasipamFrequencyOpacity(record.frequencies.position);
  const [cx,cy]=point(layout.center), inner=positive(layout.inner), outer=positive(layout.outer);
  const gap=positive(layout.arcGap), width=positive(layout.outlineWidth);
  if (inner>=outer || gap>=15) throw Error('Invalid stance ring size');
  const from=polar(cx,cy,outer,180), to=polar(cx,cy,outer,360);
  const sectors=[0,1,2,3].map(index=>({index,selected:record.poseSector===index,
    d:annularPath(cx,cy,outer,inner,135-index*45+gap,180-index*45-gap)}));
  return {
    color:'#0071bc', outer:{d:`M ${from.x} ${from.y} A ${outer} ${outer} 0 0 1 ${to.x} ${to.y}`,width},
    court:{paths,width:positive(layout.courtWidth), selection:selected&&opacity!==null?{points:selected,opacity}:null},
    technique:{text:record.technique,at:point(layout.techniqueAt),size:positive(layout.techniqueSize),
      opacity:rasipamFrequencyOpacity(record.frequencies.technique),cup:null},
    secondary:{kind:'pose' as const,opacity:rasipamFrequencyOpacity(record.frequencies.secondary),sectors,width},
  };
}

export function rasipamHitGeometry(data:RasipamHitInput) {
  if (!data || (data.inputKind!=='source' && data.inputKind!=='record')) throw Error('Invalid stroke glyph input');
  const record=hitRecord(data.record);
  const source=data.inputKind==='source';
  if (source&&data.sport!==record.sport) throw Error('Source sport and record disagree');
  const context=source?sourceContext(data.context):[];
  const frame=source?point(data.layout.frame):(record.sport==='badminton'?badmintonLayout.frame:tennisLayout.frame);
  for (const size of frame) positive(size);
  const glyph=record.sport==='badminton' ? badmintonGeometry(record,source&&data.sport==='badminton'?data.layout:badmintonLayout) :
    tennisGeometry(record,source&&data.sport==='tennis'?data.layout:tennisLayout);
  return {inputKind:data.inputKind,record,frame,context,...glyph};
}

export function rasipamHitFromRecord(record:RasipamHitRecord):RasipamHitInput {
  const data={inputKind:'record',record} as const;
  rasipamHitGeometry(data);
  return data;
}
