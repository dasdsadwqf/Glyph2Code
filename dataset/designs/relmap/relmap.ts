import{summaryFromSamples}from'../_shared/moment-summary.ts';
export interface RelHatch{box:[number,number,number,number];density:number|null;threshold:number;pitch:number;strokeWidth:number;haloWidth:number;phase?:number;borderWidth?:number}
export interface RelMapData{frame:[number,number];origin:[number,number];maxWidth:number;heightScale:number;viewScale:number;mean:number|null;lower:number|null;upper:number|null;width:number|null;strokeWidth:number;showBaseline:boolean;hatch:RelHatch|null;reference?:[number,number,number,number];atlasSize?:[number,number];sourceEvidence?:any}
const finite=(...a:number[])=>{if(a.some(x=>typeof x!=='number'||!Number.isFinite(x)))throw Error('Data must be finite. Blanks are not zeros');};
/** Reuses the project's population mean and Type7 quartile implementation. Author quantile/normalization details are unspecified. */
export function relMapFromSamples(observed:number[],reference:number[],distances:number[],normalization:{deviationReference:number;distanceReference:number}){
 if(!Array.isArray(observed)||!Array.isArray(reference)||observed.length!==reference.length||!Array.isArray(distances)||!normalization)throw Error('Match observations and references individually and supply neighbor distances as an array');finite(normalization.deviationReference,normalization.distanceReference);if(normalization.deviationReference<=0||normalization.distanceReference<=0)throw Error('Specify positive shared deviation and distance scales across grids');
 const deviations=observed.map((v,i)=>{finite(v,reference[i]!);const delta=v-reference[i]!;finite(delta);return delta;});let mean:number|null=null,lower:number|null=null,upper:number|null=null;
 if(deviations.length){const s=summaryFromSamples(deviations,1).statistics,scale=normalization.deviationReference;mean=s.mean/scale;lower=s.q1!/scale;upper=s.q3!/scale;finite(mean,lower,upper);if(Math.max(Math.abs(mean),Math.abs(lower),Math.abs(upper))>1+1e-12)throw Error('Insufficient deviation scale. Set one scale for the entire grid');}
 let width:number|null=null,meanDistance:number|null=null;if(distances.length){let max=0;for(const d of distances){finite(d);if(d<0)throw Error('Neighbor distances cannot be negative');max=Math.max(max,d);}meanDistance=max===0?0:distances.reduce((s,d)=>s+d/max,0)/distances.length*max;const normalized=meanDistance/normalization.distanceReference;finite(normalized);if(normalized>1+1e-12)throw Error('Shared distance scale below this cell’s mean distance');width=1-Math.min(1,normalized);}
 return{mean,lower,upper,width,count:deviations.length,meanDistance};
}
export function relMapGeometry(d:RelMapData, fitViewport = false){
 if(!d||!Array.isArray(d.frame)||d.frame.length!==2||!Array.isArray(d.origin)||d.origin.length!==2||typeof d.showBaseline!=='boolean')throw Error('Frame and origin must be two-dimensional and baseline switch Boolean');finite(...d.frame,...d.origin,d.maxWidth,d.heightScale,d.viewScale,d.strokeWidth);if(d.frame.some(x=>x<=0)||d.maxWidth<=0||d.heightScale<=0||d.viewScale<=0||d.strokeWidth<=0)throw Error('Frame dimensions, scale and stroke width must be positive');
 const triple=[d.mean,d.lower,d.upper],empty=triple.every(x=>x===null);if(!empty){if(triple.some(x=>x===null))throw Error('Deviation statistics must be jointly unknown or all finite');finite(...triple as number[]);if(d.lower!>d.upper!)throw Error('Lower quartile cannot exceed upper quartile');}if(d.width!==null){finite(d.width);if(d.width<0||d.width>1)throw Error('Reliability width must be in 0 to 1 or null for unknown');}
 let primary='',auxiliary='';const primaryPoints:[number,number][]=[],auxiliaryPoints:[number,number][]=[];
 if(!empty&&d.width!==null){const[cx,base]=d.origin,w=d.maxWidth*d.viewScale*d.width,height=d.heightScale*d.viewScale;finite(w,height);const left:[number,number]=[cx-w/2,base],right:[number,number]=[cx+w/2,base];primaryPoints.push(left,[cx,base-height*d.mean!],right);auxiliaryPoints.push(left,[cx,base-height*d.upper!],right,[cx,base-height*d.lower!]);for(const p of [...primaryPoints,...auxiliaryPoints])finite(...p);primary=primaryPoints.map((p,i)=>`${i?'L':'M'}${p.join(',')}`).join(' ');auxiliary=auxiliaryPoints.map((p,i)=>`${i?'L':'M'}${p.join(',')}`).join(' ')+'Z';}
 let hatchOpacity=0;if(d.hatch!==null){const h=d.hatch;if(!h||!Array.isArray(h.box)||h.box.length!==4)throw Error('Texture region requires a four-tuple or null');finite(...h.box,h.threshold,h.pitch,h.strokeWidth,h.haloWidth,h.phase??0,h.borderWidth??0);if(h.box[2]<=0||h.box[3]<=0||h.threshold<=0||h.threshold>1||h.pitch<=0||h.strokeWidth<0||h.haloWidth<0||(h.borderWidth??0)<0)throw Error('Invalid texture dimensions or scale');if(h.density!==null){finite(h.density);if(h.density<0||h.density>1)throw Error('Normalized sensor density must be 0 to 1 or null for unknown');hatchOpacity=Math.max(0,1-h.density/h.threshold);}}
 const baseline = {x1:0,y1:d.origin[1],x2:d.frame[0],y2:d.origin[1]};
 let [left, top, right, bottom] = [0, 0, ...d.frame];
 if (fitViewport) {
  function include(x: number, y: number, padding: number) {
   left = Math.min(left, x-padding); top = Math.min(top, y-padding);
   right = Math.max(right, x+padding); bottom = Math.max(bottom, y+padding);
  }
  // Include the primary miter limit and the auxiliary halo around the signed interval.
  const padding = Math.max(d.strokeWidth*2, (d.hatch?.haloWidth ?? 0)/2) + 1;
  for (const [x,y] of [...primaryPoints,...auxiliaryPoints]) include(x,y,padding);
  if (d.hatch) {
   const [x,y,w,h] = d.hatch.box, rim = (d.hatch.borderWidth ?? 0)/2+1;
   include(x,y,rim); include(x+w,y+h,rim);
  }
  if (d.showBaseline) {
   include(0,baseline.y1,d.strokeWidth*.2+1);
   include(d.frame[0],baseline.y2,d.strokeWidth*.2+1);
  }
 }
 return{viewBox:[left,top,right-left,bottom-top].join(' '),primary,auxiliary,primaryPoints,auxiliaryPoints,hatchOpacity,baseline};
}
