import type { PoemVowel } from '../_shared/poetry-radial';

type Point=readonly [number,number];
type VowelPair={current:PoemVowel | null;previous:PoemVowel | null};
interface CellLayout {center:Point;radius:number;edgeSoftness:number}

export type VowelGridInput={
  inputKind:'record';
  record:VowelPair;
  layout:{frame:Point;origin:Point;step:Point;radius:number};
} | {
  inputKind:'source-example';
  sourceKey:string;
  record:VowelPair;
  layout:{frame:Point;cells:readonly CellLayout[]};
};

const palette={
  neutral:'#d1d2d4',
  rounded:{current:'#f1592a',previous:'#f7941d'},
  unrounded:{current:'#754d9c',previous:'#b19ac6'},
};

function cellIndex(vowel:PoemVowel | null):number {
  if (vowel===null) return -1;
  if (![0,1,2].includes(vowel.frontness)||![0,1,2].includes(vowel.height)||typeof vowel.rounded!=='boolean') {
    throw new RangeError('Each vowel requires an articulation column, a height row and a rounding state.');
  }
  return vowel.height*3+vowel.frontness;
}

function finitePair(value:Point,positive=false) {
  return Array.isArray(value)&&value.length===2&&value.every(n=>Number.isFinite(n)&&(!positive||n>0));
}

export function vowelGridGeometry(data:VowelGridInput) {
  const {current,previous}=data.record;
  const now=cellIndex(current);
  const prior=cellIndex(previous);
  const {layout}=data;
  if (data.inputKind==='record') {
    const {frame,origin,step,radius}=data.layout;
    const valid=finitePair(frame,true)&&finitePair(origin)&&finitePair(step,true)&&
      Number.isFinite(radius)&&radius>0&&Number.isFinite(2*radius)&&
      origin.every((start,axis)=>Number.isFinite(start-radius)&&Number.isFinite(start+2*step[axis]+radius));
    if (!valid) throw new RangeError('The vowel grid layout requires positive dimensions and finite positions.');
  }
  if ('cells' in layout && layout.cells.length!==9) throw new RangeError('The 3×3 source grid must contain nine cell positions.');
  const cells=Array.from({length:9},(_,index)=>{
    const row=Math.floor(index/3);
    const column=index%3;
    const style:CellLayout='cells' in layout ? layout.cells[index] : {
      center:[layout.origin[0]+column*layout.step[0],layout.origin[1]+row*layout.step[1]],
      radius:layout.radius,edgeSoftness:0,
    };
    const role=index===now ? 'current' : index===prior ? 'previous' : 'neutral';
    const vowel=role==='current' ? current : role==='previous' ? previous : null;
    const shape=vowel?.rounded===false ? 'square' : 'circle';
    const color=role==='neutral' ? palette.neutral : palette[shape==='circle' ? 'rounded' : 'unrounded'][role];
    return {index,row,column,role,shape,color,...style};
  });
  return {frame:layout.frame,cells};
}
