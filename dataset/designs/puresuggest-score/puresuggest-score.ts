type Point=readonly [number,number];
type Box=readonly [number,number,number,number];
type Reading=number|null;

export interface PureSuggestPublicationRecord {
  kind:'publication';
  citingSelected:Reading;
  citedBySelected:Reading;
  keywordMatches:Reading;
  useBoost:boolean;
}

interface SelectedPublication {
  score:Reading;
  firstAuthor:boolean|null;
  recent:boolean|null;
}

export interface PureSuggestAuthorRecord {
  kind:'author';
  initials:string;
  selectedPublications:readonly SelectedPublication[]|null;
  weighting:{considerPublicationScore:boolean;boostFirstAuthors:boolean;boostRecentPublications:boolean};
}

interface AuthorObservation {
  kind:'author';
  printedScore:number;
  initials:string;
  leftStatisticObserved:Reading;
  selectedCount:Reading;
  recentObserved:boolean|null;
}

interface TextPlace {at:Point;size:number;color:string;weight:number}
interface Disk {center:Point;radius:number;color:string}
interface PublicationDisplay {
  frame:Point;
  body:{box:Box;fill:string;border:string;borderWidth:number};
  boostBadge:{center:Point;radius:number;fill:string;border:string;iconColor:string};
  scoreText:TextPlace;
  outgoingText:TextPlace;
  incomingText:TextPlace;
  outgoingArrow:Box;
  incomingArrow:Box;
}
interface AuthorDisplay {
  frame:Point;
  disk:Disk;
  scoreText:TextPlace;
  initialsText:TextPlace;
  statisticsText:TextPlace;
  recentIcon:Disk|null;
}

export interface PureSuggestOptions {
  frame:Point;
  /** Explicit publication-rendering domain endpoint for the gray background. */
  scoreAtDarkestGray?:number;
}

export type PureSuggestScoreData=
  |{inputKind:'record';record:PureSuggestPublicationRecord|PureSuggestAuthorRecord;options:PureSuggestOptions}
  |{inputKind:'source';kind:'publication';record:PureSuggestPublicationRecord;display:PublicationDisplay;sourceEvidence?:unknown}
  |{inputKind:'source';kind:'author';record:AuthorObservation;display:AuthorDisplay;sourceEvidence?:unknown};

const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const coordinate=(v:unknown):v is number=>finite(v)&&Math.abs(v)<=32768;
const size=(v:unknown):v is number=>coordinate(v)&&v>2**-20;
const integer=(v:unknown):v is number=>finite(v)&&Number.isSafeInteger(v)&&v>=0;
const numberOrUnknown=(v:unknown):v is Reading=>v===null||integer(v);
const flag=(v:unknown):v is boolean|null=>v===null||typeof v==='boolean';
const pair=(v:unknown,check=coordinate):v is Point=>Array.isArray(v)&&v.length===2&&check(v[0])&&check(v[1]);
const initials=(v:unknown):v is string=>typeof v==='string'&&v.trim().length>0&&[...v].length<=6;
const hex=(v:unknown):v is string=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v);

function readPublication(p:PureSuggestPublicationRecord){
  if(!p||p.kind!=='publication'||![p.citingSelected,p.citedBySelected,p.keywordMatches].every(numberOrUnknown)||
    typeof p.useBoost!=='boolean') throw Error('Citation and keyword counts must be nonnegative integers or null. Supply weight settings');
  return {kind:p.kind,citingSelected:p.citingSelected,citedBySelected:p.citedBySelected,keywordMatches:p.keywordMatches,useBoost:p.useBoost};
}

function readAuthor(a:PureSuggestAuthorRecord){
  if(!a||a.kind!=='author'||!initials(a.initials)||!a.weighting||
    [a.weighting.considerPublicationScore,a.weighting.boostFirstAuthors,a.weighting.boostRecentPublications].some(v=>typeof v!=='boolean')||
    (a.selectedPublications!==null&&(!Array.isArray(a.selectedPublications)||Array.from(a.selectedPublications).some(p=>
      !p||!numberOrUnknown(p.score)||!flag(p.firstAuthor)||!flag(p.recent)))))throw Error('Invalid author details, selected publications or weighting settings');
  const selected=a.selectedPublications?.map(p=>({score:p.score,firstAuthor:p.firstAuthor,recent:p.recent}))??null;
  return {kind:a.kind,initials:a.initials,selectedPublications:selected,weighting:{...a.weighting}};
}

function ensureScore(score:number){
  if(!integer(score))throw Error('Rating exceeds the exact numeric range');
  return score;
}

function paperScore(p:PureSuggestPublicationRecord){
  if(p.citingSelected===null||p.citedBySelected===null)return null;
  const total=ensureScore(p.citingSelected+p.citedBySelected);
  if(!p.useBoost||total===0)return total;
  return p.keywordMatches===null?null:ensureScore(total*2**p.keywordMatches);
}

function authorReadout(a:PureSuggestAuthorRecord){
  const papers=a.selectedPublications;
  const first=papers&&!papers.some(p=>p.firstAuthor===null)?papers.filter(p=>p.firstAuthor).length:null;
  const recent=papers?.some(p=>p.recent===true)?true:papers&&!papers.some(p=>p.recent===null)?false:null;
  let score:number|null=null;
  if(papers){
    const {considerPublicationScore,boostFirstAuthors,boostRecentPublications}=a.weighting;
    const terms=papers.map(p=>{
      const base=considerPublicationScore?p.score:1;
      if(base===0)return 0;
      if(base===null||boostFirstAuthors&&p.firstAuthor===null||boostRecentPublications&&p.recent===null)return null;
      return ensureScore(base*(boostFirstAuthors&&p.firstAuthor?2:1)*(boostRecentPublications&&p.recent?2:1));
    });
    if(!terms.includes(null))score=ensureScore(terms.reduce<number>((sum,term)=>sum+term!,0));
  }
  return {score,initials:a.initials,counts:{left:first,selected:papers?.length??null,leftMeaning:'first-author' as const},
    recent,contributions:papers};
}

function text(p:TextPlace){
  if(!p||!pair(p.at)||!size(p.size)||!hex(p.color)||![400,700].includes(p.weight))throw Error('Invalid badge text position');
  return {...p,at:[...p.at] as Point};
}

function disk(d:Disk){
  if(!d||!pair(d.center)||!size(d.radius)||!hex(d.color))throw Error('Invalid badge disc display');
  return {...d,center:[...d.center] as Point};
}

function box(b:Box,lengths=false):Box{
  if(!Array.isArray(b)||b.length!==4||!Array.from(b).every(coordinate)||
    (lengths?(!size(b[2])||!size(b[3])):(b[2]<=b[0]||b[3]<=b[1])))throw Error('Invalid badge boundary');
  return [b[0],b[1],b[2],b[3]];
}

function readPublicationDisplay(d:PublicationDisplay){
  if(!d||!pair(d.frame,size)||!d.body||!hex(d.body.fill)||!hex(d.body.border)||!size(d.body.borderWidth)||
    !d.boostBadge||!pair(d.boostBadge.center)||!size(d.boostBadge.radius)||
    ![d.boostBadge.fill,d.boostBadge.border,d.boostBadge.iconColor].every(hex))throw Error('Invalid publication badge frame or color');
  return {...d,frame:[...d.frame] as Point,body:{...d.body,box:box(d.body.box,true)},
    boostBadge:{...d.boostBadge,center:[...d.boostBadge.center] as Point},scoreText:text(d.scoreText),
    outgoingText:text(d.outgoingText),incomingText:text(d.incomingText),outgoingArrow:box(d.outgoingArrow),incomingArrow:box(d.incomingArrow)};
}

function readAuthorDisplay(d:AuthorDisplay){
  if(!d||!pair(d.frame,size))throw Error('Invalid author badge frame');
  return {...d,frame:[...d.frame] as Point,disk:disk(d.disk),recentIcon:d.recentIcon===null?null:disk(d.recentIcon),
    scoreText:text(d.scoreText),initialsText:text(d.initialsText),statisticsText:text(d.statisticsText)};
}

function publicationDisplay(frame:Point,domain:number,score:Reading,chevrons:number):PublicationDisplay {
  const r=Math.min(...frame)*.4, cx=frame[0]/2, cy=frame[1]/2+r*.07, x=cx-r,y=cy-r;
  const gray=Math.round(255-115*Math.min(1,(score??0)/domain)).toString(16).padStart(2,'0');
  const label=(a:number,b:number,s:number):TextPlace=>({at:[cx+a*r,cy+b*r],size:s*r,color:'#515151',weight:400});
  return {frame,body:{box:[x,y,2*r,2*r],fill:'#'+gray.repeat(3),border:'#5992d0',borderWidth:.045*r},
    boostBadge:{center:[x+1.84*r,y+.13*r],radius:r*(.20+.046*chevrons),fill:'#ffe396',border:'#5992d0',iconColor:'#595959'},
    scoreText:label(0,.08,.8),outgoingText:label(-.45,.67,.4),incomingText:label(.43,.67,.4),
    outgoingArrow:[cx-.83*r,cy+.47*r,cx-.64*r,cy+.66*r],incomingArrow:[cx+.62*r,cy+.47*r,cx+.81*r,cy+.66*r]};
}

function authorDisplay(frame:Point,recent:boolean|null):AuthorDisplay {
  const cx=frame[0]/2,cy=frame[1]/2,r=Math.min(...frame)*.45;
  const label=(x:number,y:number,size:number,color:string,weight:number):TextPlace=>({at:[cx+x*r,cy+y*r],color,size:size*r,weight});
  return {frame,disk:{center:[cx,cy],radius:r,color:'#000000'},scoreText:label(0,-.47,.30,'#dddddd',700),
    initialsText:label(0,.25,.60,'#eeeeee',400),statisticsText:label(recent?-.14:0,.72,.30,'#cccccc',400),
    recentIcon:recent?{center:[cx+r*.39,cy+r*.63],radius:.13*r,color:'#cccccc'}:null};
}

export function pureSuggestScoreGeometry(data:PureSuggestScoreData){
  if(data?.inputKind==='source'){
    if(data.kind==='publication'){
      const record=readPublication(data.record),display=readPublicationDisplay(data.display);
      return {kind:record.kind,inputKind:data.inputKind,record,display,viewBox:[0,0,...display.frame] as const,
        score:paperScore(record),chevrons:record.useBoost?Math.min(3,record.keywordMatches??0):0};
    }
    const r=data.record;
    if(data.kind!=='author'||!r||r.kind!=='author'||!integer(r.printedScore)||!initials(r.initials)||
      !numberOrUnknown(r.leftStatisticObserved)||!numberOrUnknown(r.selectedCount)||!flag(r.recentObserved))throw Error('Invalid reading from the authors’ figure');
    const display=readAuthorDisplay(data.display);
    if(Boolean(display.recentIcon)!==Boolean(r.recentObserved))throw Error('Inconsistent source new-work flag');
    return {kind:r.kind,inputKind:data.inputKind,display,viewBox:[0,0,...display.frame] as const,score:r.printedScore,
      initials:r.initials,counts:{left:r.leftStatisticObserved,selected:r.selectedCount,leftMeaning:null},
      recent:r.recentObserved,contributions:null};
  }
  if(data?.inputKind!=='record'||!data.options||!pair(data.options.frame,size))throw Error('Invalid rating glyph input or frame');
  const frame=[...data.options.frame] as Point,viewBox=[0,0,...frame] as const;
  if(data.record?.kind==='publication'){
    const record=readPublication(data.record),score=paperScore(record);
    const scale=data.options.scoreAtDarkestGray??100;
    if(!finite(scale)||scale<=0)throw Error('Grayscale score domain must be positive');
    const chevrons=record.useBoost?Math.min(3,record.keywordMatches??0):0;
    return {kind:record.kind,inputKind:data.inputKind,record,display:publicationDisplay(frame,scale,score,chevrons),viewBox,score,chevrons};
  }
  const record=readAuthor(data.record),readout=authorReadout(record);
  return {kind:record.kind,inputKind:data.inputKind,display:authorDisplay(frame,readout.recent),viewBox,...readout};
}

export function pureSuggestScoreFromRecord(value:unknown,options:PureSuggestOptions):PureSuggestScoreData {
  const candidate=value as PureSuggestPublicationRecord|PureSuggestAuthorRecord|null;
  const record=candidate?.kind==='publication'?readPublication(candidate):readAuthor(candidate as PureSuggestAuthorRecord);
  const data={inputKind:'record',record,options} as const;
  pureSuggestScoreGeometry(data);
  return data;
}

export function pureSuggestCitationArrow([l,t,r,b]:Box,lower:boolean){
  const points=[[0,0],[.54,0],[.54,.21],[.31,.21],[1,.79],[.82,1],[.22,.40],[.22,.67],[0,.67]];
  return `M ${points.map(([x,y])=>`${l+x!*(r-l)} ${t+(lower?1-y!:y!)*(b-t)}`).join(' L ')} Z`;
}
