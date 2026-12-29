import{annularPath}from'../_shared/smartadp.ts';
export const contoviPalette=['#8dd3c7','#ffffb3','#bebada','#fb8072','#80b1d3','#fdb462','#b3de69','#fccde5']as const;
export const contoviSlots=['Slot 1 · Cyan (conflicting names in source)','Slot 2 · Assurance','Slot 3 · Purple (conflicting names in source)','Slot 4 · Immutable Constraint','Slot 5 · Minimal Consensus','Slot 6 · Regret','Slot 7 · Actuality','Slot 8 · Regret Accusation']as const;
export interface ContoviData{frame:[number,number];center:[number,number];length:number;referenceLength:number;referenceRadius:number;sizeEncoding:'area'|'radius';reason:number;conclusion:number;stances:boolean[];outerRatio:number;strokeWidth:number;tickWidth:number;tickExtent:number;reference?:[number,number,number,number];atlasSize?:[number,number];sourceEvidence?:any}
const finite=(...a:number[])=>{if(a.some(v=>typeof v!=='number'||!Number.isFinite(v)))throw Error('Values must be finite. Blanks are not zeros');};
const unit=(v:number)=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=1;
/** Common stepped gray approximation inferred across the original panels, not an assertion of recovered author normalization. */
export function contoviGray(value:number){if(!unit(value))throw Error('Reason/Conclusion ratios must lie in 0–1');const palette=['#f0f0f0','#d9d9d9','#bdbdbd','#969696','#737373','#525252','#252525','#000000'];return palette[Math.min(7,Math.floor(value*7))]!;}
/** Reason and conclusion annotations may overlap; each is relative to the whole utterance. */
export function contoviFromAnnotations(words:number,reasonWords:number,conclusionWords:number,stanceHits:number[]){
 finite(words,reasonWords,conclusionWords);if(![words,reasonWords,conclusionWords].every(v=>Number.isSafeInteger(v)&&v>=0)||reasonWords>words||conclusionWords>words||!Array.isArray(stanceHits)||stanceHits.length!==8||stanceHits.some(v=>typeof v!=='number'||!Number.isSafeInteger(v)||v<0)||words===0&&stanceHits.some(v=>v>0))throw Error('Enter a nonnegative integer word count, Reason and Conclusion counts each at most the total word count, and 8 stance counts');
 return{length:words,reason:words?reasonWords/words:0,conclusion:words?conclusionWords/words:0,stances:stanceHits.map(n=>n>0)};
}
export function contoviGeometry(d:ContoviData){
 finite(...d.frame,...d.center,d.length,d.referenceLength,d.referenceRadius,d.outerRatio,d.strokeWidth,d.tickWidth,d.tickExtent);if(d.frame.length!==2||d.center.length!==2||d.frame.some(v=>v<=0)||d.length<0||d.referenceLength<=0||d.referenceRadius<=0||!['area','radius'].includes(d.sizeEncoding)||!unit(d.reason)||!unit(d.conclusion)||!Array.isArray(d.stances)||d.stances.length!==8||d.stances.some(v=>typeof v!=='boolean')||d.outerRatio<1||d.strokeWidth<0||d.tickWidth<0||d.tickExtent<1||d.length===0&&(d.reason>0||d.conclusion>0||d.stances.some(Boolean)))throw Error('Invalid length, relative metrics, 8 binary stances or drawing scale');
 const radius=d.referenceRadius*(d.sizeEncoding==='area'?Math.sqrt(d.length)/Math.sqrt(d.referenceLength):d.length/d.referenceLength);finite(radius);const[x,y]=d.center,outer=radius*d.outerRatio;finite(outer);
 const reason={start:180,end:180+180*d.reason,path:radius>0?annularPath(x,y,outer,radius,180,180+180*d.reason):'',fill:contoviGray(d.reason)};
 const conclusion={start:180-180*d.conclusion,end:180,path:radius>0?annularPath(x,y,outer,radius,180-180*d.conclusion,180):'',fill:contoviGray(d.conclusion)};
 const sectors=radius>0?d.stances.map((present,i)=>({present,start:-90+i*45,end:-45+i*45,path:annularPath(x,y,radius,0,-90+i*45,-45+i*45),fill:contoviPalette[i]!,label:contoviSlots[i]!})):[];
 return{radius,outer,reason,conclusion,sectors,tick:{x1:x-radius*d.tickExtent,x2:x+radius*d.tickExtent,y1:y,y2:y},viewBox:`0 0 ${d.frame.join(' ')}`};
}
