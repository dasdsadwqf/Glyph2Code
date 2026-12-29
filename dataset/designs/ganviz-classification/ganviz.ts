export type GanClass='TP'|'FN'|'FP'|'TN';
export type GanTruth='real'|'fake';
export type GanCounts=Record<GanClass,number>;
export interface GanSample{id:string;truth:GanTruth;prediction:GanTruth|null;realProbability:number|null;pixels:number[][]|null}
export interface GanvizRecord{groupId:string;samples:GanSample[]|null}
export interface GanvizOptions{predictionMode:'label'|'score';threshold:number;category:GanClass}
type EdgeValues<T>=[T,T,T,T];
export interface GanEdgeCalibration{
 truth:GanTruth;
 border:'correct'|'incorrect'|'mixed';
 basis:{strokeWidth:number;realColor:string;fakeColor:string};
 // Top, right, bottom, left. Offsets are displacements along the SVG axes.
 offsets:EdgeValues<number>;
 widths:EdgeValues<number>;
 colors:EdgeValues<string>;
}
export interface GanvizData{inputKind:'display-proxy'|'record';mode:'legend'|'thumbnail';frame:[number,number];box:[number,number,number,number];imageInset:number;imageBox?:[number,number,number,number];strokeWidth:number;edgeCalibration?:GanEdgeCalibration;dash:[number,number];dashOffsets:[number,number,number,number];realColor:string;fakeColor:string;unknownColor:string;textColor:string;fontSize:number;fontFamily:string;labelPosition:[number,number];countPosition:[number,number];opacity:number;softness?:number;displayCategory:GanClass;displayCounts:GanCounts|null;displayPixels:number[][]|null;record:GanvizRecord|null;options:GanvizOptions|null;reference?:number[];atlasSize?:number[];sourceEvidence?:any}
const categories:GanClass[]=['TP','FN','FP','TN'],truths:GanTruth[]=['real','fake'];
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v),text=(v:unknown):v is string=>typeof v==='string'&&!!v.trim(),rgb=(v:unknown):v is string=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v),pair=(v:unknown):v is[number,number]=>Array.isArray(v)&&v.length===2&&v.every(finite);
const edgeValues=(v:unknown,valid:(item:unknown)=>boolean)=>Array.isArray(v)&&v.length===4&&Array.from(v).every(valid);
function pixels(v:number[][]|null){if(v===null)return null;if(!Array.isArray(v)||!v.length||!Array.isArray(v[0])||!v[0].length||!v.every(r=>Array.isArray(r)&&r.length===v[0]!.length&&r.every(x=>finite(x)&&x>=0&&x<=1)))throw Error('Images require a complete rectangular grayscale matrix from 0 black to 1 white. Use null for unknowns');return v;}
function checkedCounts(v:GanCounts|null){if(v===null)return null;if(!v||typeof v!=='object'||!categories.every(k=>Number.isSafeInteger(v[k])&&v[k]>=0)||!Number.isSafeInteger(categories.reduce((a,k)=>a+v[k],0)))throw Error('TP/FN/FP/TN must be nonnegative safe integers or null for unknown');return{TP:v.TP,FN:v.FN,FP:v.FP,TN:v.TN};}
function category(truth:GanTruth,prediction:GanTruth):GanClass{return truth==='real'?(prediction==='real'?'TP':'FN'):(prediction==='real'?'FP':'TN');}
export function ganvizGeometry(d:GanvizData){
 if(d?.softness!==undefined&&(!finite(d.softness)||d.softness<0))throw Error('Edge softness must be finite and nonnegative');
 if(!d||!['display-proxy','record'].includes(d.inputKind)||!['legend','thumbnail'].includes(d.mode)||!pair(d.frame)||d.frame.some(x=>x<=0)||!Array.isArray(d.box)||d.box.length!==4||!d.box.every(finite)||d.box[2]<=0||d.box[3]<=0||!Number.isFinite(d.box[0]+d.box[2])||!Number.isFinite(d.box[1]+d.box[3])||![d.imageInset,d.strokeWidth,d.fontSize,d.opacity].every(finite)||d.imageInset<0||d.imageInset*2>=Math.min(d.box[2],d.box[3])||d.strokeWidth<0||d.fontSize<=0||d.opacity<0||d.opacity>1||!pair(d.dash)||d.dash.some(x=>x<=0)||!Array.isArray(d.dashOffsets)||d.dashOffsets.length!==4||!d.dashOffsets.every(finite)||![d.realColor,d.fakeColor,d.unknownColor,d.textColor].every(rgb)||!text(d.fontFamily)||!pair(d.labelPosition)||!pair(d.countPosition))throw Error('Invalid GANViz canvas, rectangle, padding, stroke width, dash, font position or RGB color');
 if(d.imageBox!==undefined&&(!Array.isArray(d.imageBox)||d.imageBox.length!==4||!d.imageBox.every(finite)||d.imageBox[2]<=0||d.imageBox[3]<=0||d.imageBox[0]<d.box[0]||d.imageBox[1]<d.box[1]||d.imageBox[0]+d.imageBox[2]>d.box[0]+d.box[2]||d.imageBox[1]+d.imageBox[3]>d.box[1]+d.box[3]))throw Error('Image viewport must be a positive-size rectangle inside the frame');
 let counts:GanCounts|null=null,cat=d.displayCategory,truth:GanTruth|null=null,sampleCount:number|null=null,status:'display-estimate'|'observed'|'empty'|'unknown'='display-estimate',bitmap:number[][]|null=null,pixelSource:'display-estimate'|'computed-mean'|'unknown'='unknown';
 if(d.inputKind==='display-proxy'){
  if(!categories.includes(cat))throw Error('Provide TP/FN/FP/TN classes');counts=checkedCounts(d.displayCounts);bitmap=pixels(d.displayPixels);pixelSource=bitmap===null?'unknown':'display-estimate';sampleCount=counts===null?null:categories.reduce((a,k)=>a+counts![k],0);
  if(d.mode==='thumbnail'&&counts){const reals=counts.TP+counts.FN,fakes=counts.FP+counts.TN;if(reals&&fakes)throw Error('Do not mix real and generated data within one thumbnail');truth=reals?'real':fakes?'fake':null;}
 }else{
  const r=d.record,o=d.options;if(!r||!text(r.groupId)||r.samples!==null&&!Array.isArray(r.samples)||!o||!['label','score'].includes(o.predictionMode)||!finite(o.threshold)||o.threshold<0||o.threshold>1||!categories.includes(o.category))throw Error('Specify record ID, samples array or null, label or score mode, a threshold in 0–1 and classes');
  cat=o.category;status=r.samples===null?'unknown':r.samples.length?'observed':'empty';sampleCount=r.samples===null?null:r.samples.length;
  if(r.samples!==null){counts={TP:0,FN:0,FP:0,TN:0};const ids=new Set<string>(),rows=[...r.samples].sort((a,b)=>String(a?.id)<String(b?.id)?-1:String(a?.id)>String(b?.id)?1:0),images:number[][][]=[],classes=new Set<GanTruth>();let unknownPrediction=false,unknownPixels=false;
   for(const s of rows){if(!s||!text(s.id)||ids.has(s.id)||!truths.includes(s.truth)||s.prediction!==null&&!truths.includes(s.prediction)||s.realProbability!==null&&(!finite(s.realProbability)||s.realProbability<0||s.realProbability>1)||o.predictionMode==='score'&&s.prediction!==null||o.predictionMode==='label'&&s.realProbability!==null)throw Error('Use unique image IDs and real/fake truth/prediction. Supply only probabilities in score mode or classes in label mode. Use explicit null for unknowns');ids.add(s.id);classes.add(s.truth);const im=pixels(s.pixels);if(im===null)unknownPixels=true;else images.push(im);const predicted=o.predictionMode==='label'?s.prediction:s.realProbability===null?null:s.realProbability>=o.threshold?'real':'fake';if(predicted===null)unknownPrediction=true;else counts[category(s.truth,predicted)]++;}
   if(d.mode==='thumbnail'&&classes.size>1)throw Error('Thumbnail sources must all be real or all generated. Do not invent colors for mixed sources');truth=classes.size===1?[...classes][0]!:null;if(unknownPrediction)counts=null;
   if(images.length&&!images.every(im=>im.length===images[0]!.length&&im[0]!.length===images[0]![0]!.length))throw Error('Images for averaging require identical dimensions without implicit scaling');
   if(d.mode==='thumbnail'&&images.length&&!unknownPixels){const h=images[0]!.length,w=images[0]![0]!.length;bitmap=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>images.reduce((a,im)=>a+im[y]![x]!,0)/images.length));pixelSource='computed-mean';}
  }
 }
 let border:'correct'|'incorrect'|'mixed'|'unknown'|'empty'='unknown',count:number|null=null;
 if(d.mode==='legend'){truth=cat==='TP'||cat==='FN'?'real':'fake';border=cat==='TP'||cat==='TN'?'correct':'incorrect';count=counts===null?null:counts[cat];bitmap=null;pixelSource='unknown';}
 else if(status==='empty')border='empty';
 else if(counts&&sampleCount){const correct=counts.TP+counts.TN,incorrect=counts.FP+counts.FN;border=correct&&incorrect?'mixed':correct?'correct':'incorrect';}
 const sourceCalibration=d.inputKind==='display-proxy'?d.edgeCalibration:undefined;
 if(sourceCalibration!==undefined&&(!sourceCalibration||!truths.includes(sourceCalibration.truth)||!['correct','incorrect','mixed'].includes(sourceCalibration.border)))throw Error('GANViz border calibration requires source class and border type');
 let calibration:GanEdgeCalibration|undefined;
 if(sourceCalibration&&sourceCalibration.truth===truth&&sourceCalibration.border===border){
  const basis=sourceCalibration.basis;
  if(!basis||!finite(basis.strokeWidth)||basis.strokeWidth<0||!rgb(basis.realColor)||!rgb(basis.fakeColor))throw Error('GANViz border calibration requires a valid shared stroke width and real and generated RGB colors');
  if(basis.strokeWidth===d.strokeWidth&&basis.realColor===d.realColor&&basis.fakeColor===d.fakeColor)calibration=sourceCalibration;
 }
 if(calibration&&(!edgeValues(calibration.offsets,finite)||!edgeValues(calibration.widths,v=>finite(v)&&v>0)||!edgeValues(calibration.colors,rgb)))throw Error('GANViz border calibration requires four finite offsets, positive stroke width and RGB color');

 const color=truth==='real'?d.realColor:truth==='fake'?d.fakeColor:d.unknownColor;
 const [x,y,w,h]=d.box;
 const [topOffset,rightOffset,bottomOffset,leftOffset]=calibration?.offsets??[0,0,0,0];
 const edgeLeft=x+leftOffset,edgeTop=y+topOffset,edgeRight=x+w+rightOffset,edgeBottom=y+h+bottomOffset;
 if(calibration&&(![edgeLeft,edgeTop,edgeRight,edgeBottom].every(finite)||edgeLeft>=edgeRight||edgeTop>=edgeBottom))throw Error('Calibrated GANViz border must form a positive-size rectangle');

 const widths=calibration?.widths??[d.strokeWidth,d.strokeWidth,d.strokeWidth,d.strokeWidth];
 const corners=[[edgeLeft,edgeTop],[edgeRight,edgeTop],[edgeRight,edgeBottom],[edgeLeft,edgeBottom]];
 const edges=corners.map((corner,i)=>({
  path:`M${corner.join(' ')}L${corners[(i+1)%4]!.join(' ')}`,
  width:widths[i]!,
  color:calibration?.colors[i]??color,
  dashed:border==='incorrect'||border==='unknown'||border==='mixed'&&i<2,
  dashOffset:d.dashOffsets[i],
 }));
 const [topWidth,rightWidth,bottomWidth,leftWidth]=widths;
 const left=Math.min(0,x,edgeLeft-leftWidth/2),top=Math.min(0,y,edgeTop-topWidth/2);
 const right=Math.max(d.frame[0],x+w,edgeRight+rightWidth/2),bottom=Math.max(d.frame[1],y+h,edgeBottom+bottomWidth/2);
 const viewBox:[number,number,number,number]=[left,top,right-left,bottom-top];
 if(calibration&&!viewBox.every(finite))throw Error('Calibrated GANViz canvas bounds must be finite');
 const rendered=bitmap===null?null:bitmap.map(row=>row.map(v=>Math.round(v*255)));
 return{status,counts,category:cat,truth,sampleCount,border,color,count,pixels:rendered,pixelSource,edges,imageBox:(d.imageBox?[...d.imageBox]:[x+d.imageInset,y+d.imageInset,w-2*d.imageInset,h-2*d.imageInset])as[number,number,number,number],viewBox};
}
export function ganvizFromRecord(base:GanvizData,record:GanvizRecord,options:GanvizOptions):GanvizData{
 const d:GanvizData={...base,inputKind:'record',record,options};
 delete d.edgeCalibration;
 ganvizGeometry(d);
 return{
  ...d,
  record:{...record,samples:record.samples===null?null:record.samples.map(sample=>({
   ...sample,pixels:sample.pixels===null?null:sample.pixels.map(row=>row.slice()),
  }))},
  options:{...options},
 };
}
