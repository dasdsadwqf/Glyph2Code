import {annularPath} from '../_shared/smartadp.ts';

type Point=readonly [number,number];
type Box=readonly [number,number,number,number];

export interface ShortcutLensStatisticsRecord {
  kind:'statistics';
  coverage:number|null;
  productivity:number|null;
  prediction:'true'|'false'|null;
}

interface Token {word:string;pos:string;aggregateCount:number|null}
export interface ShortcutLensTemplateRecord {
  kind:'template';
  /** A null entry is a wildcard. A null list means that the template is unavailable. */
  slots:readonly (Token|null)[]|null;
  coverage:number|null;
  productivity:number|null;
  selected:boolean|null;
}

type ShortcutLensRecord=ShortcutLensStatisticsRecord|ShortcutLensTemplateRecord;

export interface ShortcutLensOptions {
  frame:Point;
  coverageAtFullScale:number;
  posColors?:Readonly<Record<string,string>>;
}

interface Leader {from:Point;to:Point;width:number;color:string;dash:readonly number[]}
interface BaseDisplay {frame:Point;leaders:readonly Leader[]}
interface StatisticsDisplay extends BaseDisplay {
  center:Point;
  diskCenter:Point;
  diskRadii:Point|null;
  diskColor:string;
  ringInnerRadius:number|null;
  ringOuterRadius:number|null;
  ringStartDegrees:number;
  ringSweepDegrees:number|null;
  ringColor:string;
}

interface TextPlace {at:Point;size:number}
interface Block {box:Box;fill:string;stroke:string;strokeWidth:number;cornerRadius:number;label:TextPlace|null}
interface Track {box:Box;observedFillWidth:number|null;trackColor:string;valueColor:string;label:TextPlace;cornerRadius:number}
interface Aggregate {slot:number;triangle:readonly [Point,Point,Point];color:string;label:TextPlace}
interface Radio {center:Point;radius:number;strokeWidth:number;stroke:string}
interface TemplateDisplay extends BaseDisplay {
  blocks:readonly Block[];
  bars:{coverage:Track;productivity:Track};
  radio:Radio|null;
  aggregates:readonly Aggregate[];
}

export type ShortcutLensBlocksData=
  |{inputKind:'source';kind:'statistics';record:ShortcutLensStatisticsRecord;display:StatisticsDisplay;sourceEvidence?:unknown}
  |{inputKind:'source';kind:'template';record:ShortcutLensTemplateRecord;display:TemplateDisplay;sourceEvidence?:unknown}
  |{inputKind:'record';record:ShortcutLensRecord;options:ShortcutLensOptions};

const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const coordinate=(v:unknown):v is number=>finite(v)&&Math.abs(v)<=32768;
const positive=(v:unknown):v is number=>coordinate(v)&&v>2**-20;
const dim=(n:unknown):n is number=>coordinate(n)&&n>=0;
const angle=(v:unknown):v is number=>finite(v)&&Math.abs(v)<=720;
const count=(v:unknown):v is number|null=>v===null||finite(v)&&Number.isSafeInteger(v)&&v>=0;
const ratio=(v:unknown):v is number|null=>v===null||finite(v)&&v>=0&&v<=1;
const hex=(v:unknown):v is string=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
const pair=(v:unknown,check=coordinate):v is Point=>Array.isArray(v)&&v.length===2&&check(v[0])&&check(v[1]);
const box=(v:unknown):v is Box=>Array.isArray(v)&&v.length===4&&coordinate(v[0])&&coordinate(v[1])&&positive(v[2])&&positive(v[3]);
const word=(v:unknown):v is string=>typeof v==='string'&&v.trim().length>0&&[...v].length<=40;
const tone={true:'#2f4554',false:'#bc5555',unknown:'#a2a2a2'};

function readRecord(value:unknown):ShortcutLensRecord {
  const r=value as ShortcutLensRecord|null;
  if(!r||!count(r.coverage)||!ratio(r.productivity))throw Error('Coverage count must be a nonnegative integer and yield a fraction from 0 to 1. Null is allowed');
  if(r.kind==='statistics'){
    if(r.prediction!==null&&r.prediction!=='true'&&r.prediction!=='false')throw Error('Prediction label must be true, false or null');
    return {kind:r.kind,coverage:r.coverage,productivity:r.productivity,prediction:r.prediction};
  }
  if(r.kind!=='template'||(r.selected!==null&&typeof r.selected!=='boolean')||
    r.slots!==null&&(!Array.isArray(r.slots)||r.slots.length>32||!Array.from(r.slots).every(t=>t===null||
      t&&word(t.word)&&word(t.pos)&&count(t.aggregateCount))))throw Error('Provide a word, part of speech, aggregate count or explicit wildcard position in the template');
  return {kind:r.kind,coverage:r.coverage,productivity:r.productivity,selected:r.selected,slots:r.slots?.map(t=>t?{...t}:null)??null};
}

function readBase(d:BaseDisplay){
  if(!d||!pair(d.frame,positive)||!Array.isArray(d.leaders)||d.leaders.length>16||Array.from(d.leaders).some(line=>
    !line||!pair(line.from)||!pair(line.to)||!positive(line.width)||!hex(line.color)||
    !Array.isArray(line.dash)||line.dash.length>8||!Array.from(line.dash).every(positive)))throw Error('Invalid source frame or annotation leader');
  return {frame:[...d.frame] as Point,leaders:d.leaders.map(line=>({...line,from:[line.from[0],line.from[1]] as Point,
    to:[line.to[0],line.to[1]] as Point,dash:[...line.dash]}))};
}

function readStatistics(d:StatisticsDisplay):StatisticsDisplay {
  const base=readBase(d);
  if(!pair(d.center)||!pair(d.diskCenter)||(d.diskRadii!==null&&!pair(d.diskRadii,dim))||
    (d.ringInnerRadius!==null&&!dim(d.ringInnerRadius))||(d.ringOuterRadius!==null&&
    (!dim(d.ringOuterRadius)||d.ringInnerRadius===null||d.ringOuterRadius<d.ringInnerRadius))||
    !angle(d.ringStartDegrees)||(d.ringSweepDegrees!==null&&(!finite(d.ringSweepDegrees)||d.ringSweepDegrees<0||d.ringSweepDegrees>360))||
    !hex(d.diskColor)||!hex(d.ringColor))throw Error('Invalid statistics circle or yield arc');
  return {...d,...base,center:[...d.center],diskCenter:[...d.diskCenter],diskRadii:d.diskRadii?[...d.diskRadii]:null};
}

function readText(v:TextPlace){
  if(!v||!pair(v.at)||!positive(v.size))throw Error('Invalid text cell coordinates or dimensions');
  return {...v,at:[...v.at] as Point};
}

function readTrack(t:Track){
  if(!t||!box(t.box)||!hex(t.trackColor)||!hex(t.valueColor)||!dim(t.cornerRadius)||
    (t.observedFillWidth!==null&&(!dim(t.observedFillWidth)||t.observedFillWidth>t.box[2])))throw Error('Template data bar exceeds track');
  return {...t,box:[...t.box] as Box,label:readText(t.label)};
}

function readTemplate(d:TemplateDisplay,record:ShortcutLensTemplateRecord):TemplateDisplay {
  const base=readBase(d);
  const expected=record.slots?.length??0;
  if(!Array.isArray(d.blocks)||d.blocks.length!==expected||!Array.isArray(d.aggregates)||d.aggregates.length>expected||!d.bars) {
    throw Error('Template blocks and record positions must match');
  }
  const blocks=d.blocks.map(block=>{
    if(!block||!box(block.box)||!hex(block.fill)||!hex(block.stroke)||!positive(block.strokeWidth)||!dim(block.cornerRadius))throw Error('Invalid template block style');
    const [x,y,w,h]=block.box;
    return {...block,box:[x,y,w,h] as Box,label:block.label===null?null:readText(block.label)};
  });
  const aggregates=d.aggregates.map(mark=>{
    if(!mark||!Number.isInteger(mark.slot)||mark.slot<0||mark.slot>=expected||!(record.slots?.[mark.slot]?.aggregateCount??0)||
      !Array.isArray(mark.triangle)||mark.triangle.length!==3||!Array.from(mark.triangle).every(p=>pair(p))||!hex(mark.color))throw Error('Invalid aggregate triangle position');
    const [a,b,c]=mark.triangle;
    const triangle:[Point,Point,Point]=[[a[0],a[1]],[b[0],b[1]],[c[0],c[1]]];
    return {...mark,triangle,label:readText(mark.label)};
  });
  const radio=d.radio;
  if(radio!==null&&(!radio||!pair(radio.center)||!positive(radio.radius)||!positive(radio.strokeWidth)||!hex(radio.stroke)))throw Error('Invalid selection marker style');
  return {...base,blocks,aggregates,radio:radio?{...radio,center:[...radio.center]}:null,
    bars:{coverage:readTrack(d.bars.coverage),productivity:readTrack(d.bars.productivity)}};
}

function statisticsDisplay(r:ShortcutLensStatisticsRecord,o:ShortcutLensOptions):StatisticsDisplay {
  const [w,h]=o.frame;
  const radius=r.coverage===null?null:Math.min(w,h)*.36*Math.min(1,r.coverage/o.coverageAtFullScale);
  const center:Point=[w/2,h/2];
  const outline=radius===null||radius===0?null:radius+Math.min(w,h)*.032;
  return {frame:o.frame,leaders:[],center,diskCenter:center,diskRadii:radius===null?null:[radius,radius],
    diskColor:tone[r.prediction??'unknown'],ringInnerRadius:outline,ringOuterRadius:outline===null?null:outline+Math.min(w,h)*.018,
    ringStartDegrees:-90,ringSweepDegrees:r.productivity===null?null:r.productivity*360,ringColor:'#000000'};
}

function templateDisplay(r:ShortcutLensTemplateRecord,o:ShortcutLensOptions):TemplateDisplay {
  const [w,h]=o.frame;
  const slotWidth=Math.min(w*.22,w*.62/Math.max(1,r.slots?.length??0)), left=w*.245,top=h*.27,high=h*.28;
  const posColors={pronoun:'#ffcf92',adposition:'#d2bbdd',...o.posColors};
  const blocks:Block[]=(r.slots??[]).map((token,i)=>({box:[left+i*slotWidth,top,slotWidth,high],
    fill:token&&Object.hasOwn(posColors,token.pos)?(posColors as Record<string,string>)[token.pos]!:'#ffffff',stroke:'#777777',
    strokeWidth:Math.min(slotWidth,high)*.075,cornerRadius:Math.min(slotWidth,high)*.12,
    label:token?{at:[left+(i+.5)*slotWidth,top+.73*high],size:Math.min(high*.61,slotWidth/Math.max(2,[...token.word].length)*1.35)}:null}));
  const aggregates:Aggregate[]=[];
  for(const [slot,token] of (r.slots??[]).entries()){
    if(!token?.aggregateCount)continue;
    const x=left+(slot+.18)*slotWidth,y=top-h*.12,dx=Math.min(slotWidth,h)*.23;
    aggregates.push({slot,color:'#ffa500',triangle:[[x-dx,y],[x+dx,y],[x,y+dx*1.4]],
      label:{at:[x+2*dx,y+dx],size:h*.115}});
  }
  const track=(y:number,fraction:number|null):Track=>({box:[left,y,w*.54,h*.103],observedFillWidth:fraction===null?null:w*.54*fraction,
    trackColor:'#e7e5e7',valueColor:tone.true,cornerRadius:h*.025,label:{at:[left-w*.108,y+h*.103],size:h*.15}});
  return {frame:o.frame,leaders:[],blocks,aggregates,radio:r.selected===null?null:{center:[w*.14,top+high/2],radius:h*.079,strokeWidth:h*.008,stroke:'#777777'},
    bars:{coverage:track(h*.64,r.coverage===null?null:Math.min(1,r.coverage/o.coverageAtFullScale)),productivity:track(h*.80,r.productivity)}};
}

export function shortcutLensArcPath(center:Point,inner:number|null,outer:number|null,start:number,sweep:number|null){
  if(inner===null||outer===null||!sweep)return '';
  return sweep===360?annularPath(...center,outer,inner,start,start+180)+annularPath(...center,outer,inner,start+180,start+360):
    annularPath(...center,outer,inner,start,start+sweep);
}

export function shortcutLensBlocksGeometry(data:ShortcutLensBlocksData){
  if(!data||data.inputKind!=='source'&&data.inputKind!=='record')throw Error('Invalid shortcut glyph input type');
  const record=readRecord(data.record);
  if(data.inputKind==='source'){
    if(data.kind==='statistics'&&record.kind==='statistics'){
      const display=readStatistics(data.display);
      return {kind:record.kind,inputKind:data.inputKind,record,display,viewBox:[0,0,...display.frame] as const};
    }
    if(data.kind==='template'&&record.kind==='template'){
      const display=readTemplate(data.display,record);
      return {kind:record.kind,inputKind:data.inputKind,record,display,viewBox:[0,0,...display.frame] as const};
    }
    throw Error('Inconsistent source record mode');
  }
  const o=data.options;
  if(!o||!pair(o.frame,positive)||!finite(o.coverageAtFullScale)||o.coverageAtFullScale<=0||
    o.posColors!==undefined&&(!o.posColors||typeof o.posColors!=='object'||Array.isArray(o.posColors)||
    !Object.entries(o.posColors).every(([name,color])=>word(name)&&hex(color))))throw Error('Specify the frame, coverage scale and valid part-of-speech colors');
  const viewBox=[0,0,...o.frame] as const;
  if(record.kind==='statistics')return {kind:record.kind,inputKind:data.inputKind,record,display:readStatistics(statisticsDisplay(record,o)),viewBox};
  return {kind:record.kind,inputKind:data.inputKind,record,display:readTemplate(templateDisplay(record,o),record),viewBox};
}

export function shortcutLensBlocksFromRecord(value:unknown,options:ShortcutLensOptions):ShortcutLensBlocksData {
  const data={inputKind:'record',record:readRecord(value),options} as const;
  shortcutLensBlocksGeometry(data);
  return data;
}
