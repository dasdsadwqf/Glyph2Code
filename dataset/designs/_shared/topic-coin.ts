import{annularPath}from'./smartadp.ts';
export const topicCoinColors=['#ff930b','#238bc1','#32ac3a']as const;
export const topicCoinAngles=[90,-30,210]as const;
export interface TopicWord{text:string;weight:number}
export interface TopicInk{left:number;right:number;ascent:number;descent:number}
export type TopicMeasure=((text:string,size:number,family:string)=>TopicInk)&{validateSource?:(words:TopicPlacedWord[],center:[number,number],radius:number,family:string)=>boolean};
/** Browser-native font measurement at canonical size avoids tiny-font integer hinting in layout calculations. */
export function createTopicCanvasMeasure():TopicMeasure{
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');if(!ctx)throw Error('浏览器不支持2D字体测量');const cache=new Map<string,TopicInk>(),inkChecks=new Map<string,boolean>();
 const measure:TopicMeasure=(text,size,family)=>{const key=family+'\n'+text;let m=cache.get(key);if(!m){ctx.font=`1000px ${family}`;const q=ctx.measureText(text);m={left:q.actualBoundingBoxLeft,right:q.actualBoundingBoxRight,ascent:q.actualBoundingBoxAscent,descent:q.actualBoundingBoxDescent};cache.set(key,m);}return{left:m.left*size/1000,right:m.right*size/1000,ascent:m.ascent*size/1000,descent:m.descent*size/1000};};
 measure.validateSource=(words,center,radius,family)=>{
  const[cx,cy]=center,key=JSON.stringify([family,radius,words.map(w=>[w.text,w.fontSize,w.x-cx,w.y-cy])]);if(inkChecks.has(key))return inkChecks.get(key)!;
  const scale=4,margin=radius+8,width=Math.ceil(margin*2*scale),probe=document.createElement('canvas');probe.width=probe.height=width;const c=probe.getContext('2d',{willReadFrequently:true});if(!c)return false;const owners=new Uint32Array(width*width);let valid=true;
  for(let wi=0;wi<words.length&&valid;wi++){const w=words[wi]!;c.clearRect(0,0,width,width);c.font=`${w.fontSize*scale}px ${family}`;c.fillStyle='black';c.fillText(w.text,(w.x-cx+margin)*scale,(w.y-cy+margin)*scale);const pixels=c.getImageData(0,0,width,width).data;
   for(let i=0;i<owners.length;i++){if(pixels[i*4+3]!<128)continue;const x=(i%width+.5)/scale-margin,y=(Math.floor(i/width)+.5)/scale-margin;if(Math.hypot(x,y)>radius||owners[i]){valid=false;break;}owners[i]=wi+1;}
  }
  inkChecks.set(key,valid);return valid;
 };return measure;
}

export interface TopicCoinStyle{borderBase:number;borderRange:number;distinctivenessReference:number;characteristicReference:number;maxArc:number;classPad:number;dividerWidth:number;grayLabelSize:number;classLabelSize:number;grayLabelGap:number;classLabelXGap:number;classLabelYOffset:number;orangeLabelGap:number}
/** Shared inverse display calibration, not a claim that author normalization was recovered. */
export const topicCoinDefaultStyle:TopicCoinStyle={borderBase:1.6228,borderRange:4.0568,distinctivenessReference:49.47,characteristicReference:29.13,maxArc:60,classPad:1.6228,dividerWidth:.8112,grayLabelSize:9.5,classLabelSize:6.2,grayLabelGap:3.108,classLabelXGap:4,classLabelYOffset:-4.384,orangeLabelGap:7.356};
export interface TopicCoinData{frame:[number,number];center:[number,number];radius:number;distinctiveness:number;classes:{assigned:boolean;characteristic:number|null}[];words:TopicWord[];wordReference:number;fontMaxSize:number;fontFamily:string;valueFontFamily:string;layoutMode:'reuse'|'pack';wordGap:number;seed:number;showValues:boolean;encodeOpacity:boolean;style?:Partial<TopicCoinStyle>;sourceLayout?:{signature:string;offsets:[number,number][]};reference?:[number,number,number,number];atlasSize?:[number,number];sourceEvidence?:any}
export interface TopicPlacedWord{text:string;weight:number;fontSize:number;x:number;y:number;cx:number;cy:number;box:[number,number,number,number]}
const finite=(...a:number[])=>{if(a.some(v=>typeof v!=='number'||!Number.isFinite(v)))throw Error('数值必须有限，空白不能当零');};
export function topicWordSignature(d:TopicCoinData){return JSON.stringify([d.words.map(w=>[w.text,w.weight]),d.radius,d.fontMaxSize,d.wordReference,d.fontFamily,d.wordGap,d.seed]);}
export function topicWordsFromCounts(terms:{text:string;count:number}[],totalTokens:number):TopicWord[]{
 if(!Array.isArray(terms)||!Number.isSafeInteger(totalTokens)||totalTokens<0)throw Error('词项数组和总体词数无效');const counts=new Map<string,number>();let sum=0;
 for(const w of terms){if(!w||typeof w.text!=='string'||!w.text.trim()||!Number.isSafeInteger(w.count)||w.count<0)throw Error('词项须非空、计数须非负整数');const text=w.text.trim();sum+=w.count;if(!Number.isSafeInteger(sum)||sum>totalTokens)throw Error('词项计数不能超过给定总体');counts.set(text,(counts.get(text)??0)+w.count);}
 return[...counts].filter(([,n])=>n>0).map(([text,count])=>({text,weight:count/totalTokens}));
}
const separated=(a:number[],b:number[],gap:number)=>a[2]!+gap<=b[0]!||b[2]!+gap<=a[0]!||a[3]!+gap<=b[1]!||b[3]!+gap<=a[1]!;
export function topicCoinGeometry(d:TopicCoinData,measure:TopicMeasure){
 if(!d||!Array.isArray(d.frame)||d.frame.length!==2||!Array.isArray(d.center)||d.center.length!==2)throw Error('画框和中心须二维');finite(...d.frame,...d.center,d.radius,d.distinctiveness,d.wordReference,d.fontMaxSize,d.wordGap,d.seed);if(d.frame.some(v=>v<=0)||d.radius<=0||d.distinctiveness<0||d.wordReference<=0||d.fontMaxSize<=0||d.wordGap<0||!Number.isSafeInteger(d.seed)||!['reuse','pack'].includes(d.layoutMode)||typeof d.showValues!=='boolean'||typeof d.encodeOpacity!=='boolean'||typeof d.fontFamily!=='string'||!d.fontFamily.trim()||typeof d.valueFontFamily!=='string'||!d.valueFontFamily.trim())throw Error('topic coin显示参数无效');
 const style={...topicCoinDefaultStyle,...d.style};finite(...Object.values(style));if(style.borderBase<=0||style.borderRange<0||style.distinctivenessReference<=0||style.characteristicReference<=0||style.maxArc<=0||style.maxArc>120||style.classPad<0||style.dividerWidth<0||style.grayLabelSize<=0||style.classLabelSize<=0||style.grayLabelGap<0||style.classLabelXGap<0||style.orangeLabelGap<0)throw Error('边框、标签或全局归一配置无效');
 if(!Array.isArray(d.classes)||d.classes.length!==3)throw Error('需要InfoVis/SciVis/Siggraph三个类');for(const c of d.classes){if(typeof c.assigned!=='boolean')throw Error('类别归属须为布尔值');if(c.characteristic===null){if(c.assigned)throw Error('归属类别需要已知特征性；未知值不能当零');continue;}finite(c.characteristic);if(c.characteristic<0)throw Error('特征性不能为负');if(c.assigned&&c.characteristic/style.characteristicReference*style.maxArc>120)throw Error('类弧超过120度，请增大全局特征性参考值');}
 if(!Array.isArray(d.words))throw Error('词项须为数组');const ids=new Set<string>();for(const w of d.words){if(typeof w.text!=='string'||!w.text.trim()||ids.has(w.text))throw Error('词项须非空且不重复');ids.add(w.text);finite(w.weight);if(w.weight<0)throw Error('词权重不能为负');}
 if(d.sourceLayout){if(typeof d.sourceLayout.signature!=='string'||!Array.isArray(d.sourceLayout.offsets))throw Error('布局缓存无效');for(const p of d.sourceLayout.offsets){if(!Array.isArray(p)||p.length!==2)throw Error('布局位置须二维');finite(...p);}}
 const borderWidth=style.borderBase+style.borderRange*d.distinctiveness/style.distinctivenessReference;finite(borderWidth);const[cx,cy]=d.center;
 const metrics=(text:string,size:number,family:string)=>{const m=measure(text,size,family);finite(m.left,m.right,m.ascent,m.descent);if(m.left+m.right<=0||m.ascent+m.descent<=0)throw Error('字体测量没有可见宽高');return m;};
 const prepared=d.words.flatMap((w,index)=>{if(w.weight===0)return[];const fontSize=d.fontMaxSize*(w.weight/d.wordReference);finite(fontSize);const m=metrics(w.text,fontSize,d.fontFamily);return[{...w,index,fontSize,m,width:m.left+m.right,height:m.ascent+m.descent}];});
 const place=(w:typeof prepared[number],x:number,y:number):TopicPlacedWord=>({text:w.text,weight:w.weight,fontSize:w.fontSize,cx:x,cy:y,x:x-(w.m.right-w.m.left)/2,y:y+(w.m.ascent-w.m.descent)/2,box:[x-w.width/2,y-w.height/2,x+w.width/2,y+w.height/2]});
 const inside=(w:TopicPlacedWord,r:number)=>[w.box[0],w.box[2]].every(x=>[w.box[1],w.box[3]].every(y=>Math.hypot(x-cx,y-cy)<=r+1e-9));
 let radius=Math.max(d.radius,borderWidth/2+d.wordGap+.001),words:TopicPlacedWord[]=[],layoutSource:'source-cache'|'generated'='generated';
 if(d.layoutMode==='reuse'&&d.sourceLayout?.signature===topicWordSignature(d)&&d.sourceLayout.offsets.length===d.words.length){const candidate=prepared.map(w=>{const p=d.sourceLayout!.offsets[w.index]!;return place(w,cx+p[0],cy+p[1]);});if(candidate.every((w,i)=>inside(w,radius-borderWidth/2-d.wordGap)&&candidate.slice(i+1).every(b=>separated(w.box,b.box,d.wordGap)))||measure.validateSource?.(candidate,d.center,radius-borderWidth/2-d.wordGap,d.fontFamily)){words=candidate;layoutSource='source-cache';}}
 if(layoutSource==='generated'&&prepared.length){
  const area=prepared.reduce((s,w)=>s+(w.width+d.wordGap)*(w.height+d.wordGap),0),diagonal=Math.max(...prepared.map(w=>Math.hypot(w.width,w.height)));finite(area,diagonal);radius=Math.max(radius,borderWidth/2+d.wordGap+Math.max(diagonal/2,Math.sqrt(area/(Math.PI*.55)))+.01);const ordered=[...prepared].sort((a,b)=>b.fontSize-a.fontSize||a.text.localeCompare(b.text));let success=false;
  for(let attempt=0;attempt<12&&!success;attempt++){
   const placed:TopicPlacedWord[]=[],available=radius-borderWidth/2-d.wordGap;let failed=false;
   for(const w of ordered){let found=false;for(let t=0;t<3000;t++){const rho=available*Math.sqrt(t/3000),angle=t*2.399963229728653+(d.seed%10000)*.173,candidate=place(w,cx+rho*Math.cos(angle),cy+rho*Math.sin(angle));if(inside(candidate,available)&&placed.every(b=>separated(candidate.box,b.box,d.wordGap))){placed.push(candidate);found=true;break;}}if(!found){failed=true;break;}}
   if(!failed){words=prepared.map(w=>placed.find(p=>p.text===w.text)!);success=true;}else radius*=1.18;
  }
  if(!success)throw Error('无法在有限布局搜索中放入所有词项；没有丢弃或缩小词权重');
 }
 finite(radius);const innerRadius=radius-borderWidth/2-d.wordGap,gray=topicCoinAngles.map(angle=>({path:annularPath(cx,cy,radius+borderWidth/2,radius-borderWidth/2,angle-60,angle+60)}));
 const arcs=d.classes.flatMap((c,i)=>{if(!c.assigned||c.characteristic===null||c.characteristic===0)return[];const angle=topicCoinAngles[i]!,span=c.characteristic/style.characteristicReference*style.maxArc;return[{classIndex:i,angle,span,fill:topicCoinColors[i]!,path:annularPath(cx,cy,radius+borderWidth/2+style.classPad,Math.max(0,radius-borderWidth/2-style.classPad),angle-span/2,angle+span/2)}];});
 const assigned=d.classes.filter(c=>c.assigned),average=assigned.length?assigned.reduce((s,c)=>s+c.characteristic!,0)/assigned.length:0,opacity=d.encodeOpacity?Math.min(1,average/style.characteristicReference):1;
 const labels:{text:string;fill:string;fontSize:number;x:number;y:number;box:[number,number,number,number];strokeWidth:number;classIndex:number}[]=[];
 const label=(text:string,size:number,fill:string,x:number,y:number,align:'center'|'left'|'right',vertical:'center'|'top'|'bottom',classIndex:number)=>{const m=metrics(text,size,d.valueFontFamily),w=m.left+m.right,h=m.ascent+m.descent,xx=align==='left'?x+w/2:align==='right'?x-w/2:x,yy=vertical==='top'?y+h/2:vertical==='bottom'?y-h/2:y;labels.push({text,fill,fontSize:size,x:xx-(m.right-m.left)/2,y:yy+(m.ascent-m.descent)/2,box:[xx-w/2,yy-h/2,xx+w/2,yy+h/2],strokeWidth:classIndex<0?0:.2612,classIndex});};
 if(d.showValues){label(d.distinctiveness.toFixed(2),style.grayLabelSize,'#a9a9a9',cx,cy-radius-style.grayLabelGap,'center','bottom',-1);d.classes.forEach((c,i)=>{if(!c.assigned)return;const text=c.characteristic!.toFixed(2);if(i===0)label(text,style.classLabelSize,topicCoinColors[i]!,cx,cy+radius+style.orangeLabelGap,'center','top',i);else label(text,style.classLabelSize,topicCoinColors[i]!,cx+(i===1?1:-1)*(radius*Math.cos(Math.PI/6)+style.classLabelXGap),cy-radius/2+style.classLabelYOffset,i===1?'left':'right','center',i);});}
 const extent=radius+borderWidth/2+style.classPad+2,boxes=[[0,0,...d.frame],[cx-extent,cy-extent,cx+extent,cy+extent],...labels.map(l=>l.box)],view=[Math.min(...boxes.map(b=>b[0]!)),Math.min(...boxes.map(b=>b[1]!)),Math.max(...boxes.map(b=>b[2]!)),Math.max(...boxes.map(b=>b[3]!))];finite(...view,...words.flatMap(w=>[w.x,w.y,...w.box]),...labels.flatMap(w=>[w.x,w.y,...w.box]));
 return{words,layoutSource,radius,innerRadius,borderWidth,gray,arcs,labels,opacity,style,viewBox:`${view[0]} ${view[1]} ${view[2]!-view[0]!} ${view[3]!-view[1]!}`};
}
