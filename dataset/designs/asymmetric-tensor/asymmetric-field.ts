import{paintAsymmetric,type AsymmetricValues}from'../_shared/asymmetric-tensor.ts';
export interface AsymmetricFieldData{frame:[number,number];center:[number,number];matrix:[number,number,number,number];pixelScale:number;normPower:number;rampGain?:number;reference?:[number,number,number,number];atlasSize?:[number,number];sourceEvidence?:any}
const finite=(...a:number[])=>{if(a.some(v=>typeof v!=='number'||!Number.isFinite(v)))throw Error('Matrix entries and display parameters must be finite. Blanks cannot count as zero');};
export function matrixToAsymmetric(matrix:readonly number[]){
 if(!Array.isArray(matrix)||matrix.length!==4)throw Error('Supply four matrix entries [a,b,c,d]');finite(...matrix);const[a,b,c,d]=matrix as AsymmetricFieldData['matrix'];const norm=Math.hypot(a,b,c,d),dilation=(a+d)/Math.SQRT2,stretch=Math.hypot(a-d,b+c)/Math.SQRT2,rotation=(c-b)/Math.SQRT2,orientation=stretch>0?Math.atan2(b+c,a-d)*90/Math.PI:0;finite(norm,dilation,stretch,rotation,orientation);return{dilation,stretch,rotation,orientation,norm};
}
export function asymmetricToMatrix(values:AsymmetricValues):AsymmetricFieldData['matrix']{
 const{dilation:d,stretch:s,rotation:r,orientation}=values;finite(d,s,r,orientation);if(s<0)throw Error('Extension must be nonnegative');const angle=orientation*Math.PI/90,xx=s*Math.cos(angle),xy=s*Math.sin(angle),matrix:[number,number,number,number]=[(d+xx)/Math.SQRT2,(xy-r)/Math.SQRT2,(xy+r)/Math.SQRT2,(d-xx)/Math.SQRT2];finite(...matrix);return matrix;
}
export function asymmetricFieldGeometry(d:AsymmetricFieldData){
 if(!Array.isArray(d.frame)||d.frame.length!==2||!Array.isArray(d.center)||d.center.length!==2)throw Error('Frame and center must be two-dimensional');finite(...d.frame,...d.center,d.pixelScale,d.normPower,d.rampGain??1);if(d.frame.some(v=>!Number.isInteger(v)||v<=0)||d.pixelScale<=0||d.normPower<0||d.normPower>1||(d.rampGain??1)<0)throw Error('Invalid display scale or norm exponent');
 const raw=matrixToAsymmetric(d.matrix),norm=raw.norm,values:AsymmetricValues={dilation:norm?raw.dilation/norm:0,stretch:norm?raw.stretch/norm:0,rotation:norm?raw.rotation/norm:0,orientation:raw.orientation,style:'full'},pixelsPerUnit=norm>0?d.pixelScale*norm**d.normPower:0;finite(pixelsPerUnit);return{raw,values,pixelsPerUnit};
}
const workingCanvases=new WeakMap<HTMLCanvasElement,HTMLCanvasElement>();
/** Reuse the existing unit glyph painter; field magnitude affects placement scale, never a cached source image. */
export function paintAsymmetricField(canvas:HTMLCanvasElement,data:AsymmetricFieldData){
 const g=asymmetricFieldGeometry(data);if(canvas.width!==data.frame[0])canvas.width=data.frame[0];if(canvas.height!==data.frame[1])canvas.height=data.frame[1];const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return;ctx.clearRect(0,0,canvas.width,canvas.height);if(g.raw.norm===0)return;
 let unit=workingCanvases.get(canvas);if(!unit){unit=document.createElement('canvas');unit.width=unit.height=240;workingCanvases.set(canvas,unit);}const nativePixels=paintAsymmetric(unit,g.values,1,{rampGain:data.rampGain??1});if(!nativePixels)return;const factor=g.pixelsPerUnit/nativePixels,x=data.center[0]-unit.width/2*factor,y=data.center[1]-unit.height/2*factor;finite(factor,x,y);ctx.drawImage(unit,x,y,unit.width*factor,unit.height*factor);
}
