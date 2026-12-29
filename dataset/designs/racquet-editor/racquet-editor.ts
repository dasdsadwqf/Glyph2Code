import {racquetEventArcPath} from '../_shared/racquet-event.ts';

type Pair=readonly [number,number];
type Technique='serving'|'offensive'|'control'|'defensive'|'other';
type BallPosition='forehand'|'middle'|'backhand';
type StrikePosition='serving'|'forehand'|'back-turn'|'backhand'|'pivot';

export interface RacquetEditorRecord {
  strikeTechnique:Technique|null;
  ballPosition:BallPosition|null;
  strikePosition:StrikePosition|null;
}

interface RacquetEditorLayout {
  frame:Pair;
  center:Pair;
  radius:number;
  ringWidth:number;
  gap:number;
  barWidth:number;
  barHeight:number;
  barGap:number;
  shapeSize:number;
  shapeWidth:number;
  colors:{track:string;active:string;bar:string;shape:string};
}

export type RacquetEditorInput = {layout:RacquetEditorLayout} & (
  {inputKind:'record';record:RacquetEditorRecord} |
  {inputKind:'display-proxy';observed:RacquetEditorRecord}
);

const ballCounts={forehand:3,middle:2,backhand:1} as const;
const positions={serving:null,forehand:90,'back-turn':0,backhand:180,pivot:270} as const;
const techniques=['serving','offensive','control','defensive','other'] as const;
const positive=(n:number)=>Number.isFinite(n)&&n>0;
const pair=(v:Pair)=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite);

export function racquetEditorGeometry(input:RacquetEditorInput) {
  const {layout}=input;
  const {frame,center,radius,ringWidth,gap,barWidth,barHeight,barGap,shapeSize,shapeWidth,colors}=layout;
  if (!pair(frame)||!pair(center)||![...frame,radius,ringWidth,gap,barWidth,barHeight,barGap,shapeSize,shapeWidth].every(positive)||
      ringWidth>=2*radius || gap>=radius || [colors.track,colors.active,colors.bar,colors.shape].some(
        color=>typeof color!=='string'||!/^#[0-9a-f]{6}$/i.test(color))) throw new RangeError('Invalid stroke preview size, ring or palette.');
  const record=input.inputKind==='record' ? input.record : input.observed;
  if (!record||!['record','display-proxy'].includes(input.inputKind)) throw new RangeError('Provide stroke preview input.');
  const {strikeTechnique,ballPosition,strikePosition}=record;
  if (strikeTechnique!==null&&!techniques.includes(strikeTechnique)||
      ballPosition!==null&&!Object.hasOwn(ballCounts,ballPosition)||
      strikePosition!==null&&!Object.hasOwn(positions,strikePosition)) throw new RangeError('Invalid stroke technique or position category.');
  const quadrant=strikePosition===null ? null : positions[strikePosition];
  const ring={center,radius,width:ringWidth,gaps:[gap,gap] as Pair,track:colors.track,active:colors.active,
              start:quadrant??0,sweep:quadrant===null ? 0 : 90};
  const [cx,cy]=center;
  const barCount=ballPosition===null?0:ballCounts[ballPosition];
  const y0=cy-((barCount-1)*(barHeight+barGap)+barHeight)/2;
  const bars=Array.from({length:barCount},(_,i)=>({x:cx-barWidth/2,y:y0+i*(barHeight+barGap),width:barWidth,height:barHeight}));
  const move=([x,y]:Pair):Pair=>[cx+x*shapeSize,cy+y*shapeSize];
  const outlines:readonly (readonly Pair[])[]=strikeTechnique==='control' ? [
    [[-.39,-.62],[0,-1],[.39,-.62]], [[.62,-.39],[1,0],[.62,.39]],
    [[.39,.62],[0,1],[-.39,.62]], [[-.62,.39],[-1,0],[-.62,-.39]]
  ] : strikeTechnique==='offensive' ? [[[-.72,-.08],[0,-.8],[.72,-.08]],[[-.72,.72],[0,0],[.72,.72]]]
    : strikeTechnique==='defensive' ? [[[-.7,-.63],[0,-.97],[.7,-.63],[.65,.35],[0,.93],[-.65,.35],[-.7,-.63]]]
    : strikeTechnique==='other' ? [[[-.7,-.6],[.7,-.6]],[[-.7,0],[.7,0]],[[-.7,.6],[.7,.6]]] : [];
  const missing=[strikeTechnique,ballPosition,strikePosition].filter(value=>value===null).length;
  return {state:missing===0?'observed':missing===3?'unknown':'partial',circleRadius:strikeTechnique==='serving'?shapeSize:null,
    ring,arc:racquetEventArcPath(ring),bars,outlines:outlines.map(line=>line.map(move))} as const;
}
