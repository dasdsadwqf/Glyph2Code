// Mapping reference: EmiliaStahlbom/copycatDemo, Apache-2.0, commit 305a2a223097470e2adf5251752d635b61f7eea6.
// Vue/SVG geometry and null-safe aggregation are implemented here without the author's React/D3 application.
import{annularPath,polar}from'./smartadp.ts';
type P=[number,number];export type CopycatTarget={position:number;difference:number|null};
export interface CopycatRecord{interval:P;targets:CopycatTarget[]|null;alleles:(number|null)[]|null;genes:P[]|null;exons:P[]|null}
type AlleleBin = {fraction:number|null; count:number|null; angularSpan?:number};
export interface CopycatData{inputKind:'display-estimate'|'call-data';mode:'call'|'alleles'|'length';frame:P;center:P;radius:number;empty:boolean;expanded:boolean;geneCovered:boolean|null;exonFraction:number|null;coverage:(number|null)[];coverageMax:number;alleles:AlleleBin[];afCountMax:number;afTotal:number;afEncoding:'presence'|'histogram'|'radius'|'sectors'|'rays';afThreshold:number;afAngles:P;afCenter:P;afInner:number;afOuter:number;afBand:number;afHole:number;afBackground:boolean;afBackdropRadius?:number;afAspectRatio?:number;afStrokeWidth?:number;bowCenter:P;bowRadius:number;bowWidth:number;bowThick:number;bowTicks:boolean;bowTickHeight:number;coverageFrame:[number,number,number,number];length:number|null;comparisonLength:number|null;lengthDomain:P;lengthRadius:number;lengthAngle:number;lengthOrigin:P;lengthShape?:'sector'|'triangle';lengthTilt?:number;palette:Record<'positive'|'negative'|'af'|'afBackground'|'bow'|'background'|'border'|'length'|'difference',string>;borderWidth:number;shadow:number;softness?:number;groove?:boolean;coverageBarRatio?:number;record:CopycatRecord|null;statistics:any;reference?:[number,number,number,number];atlasSize?:P;sourceEvidence?:any}
const finite=(v:number)=>{if(typeof v!=='number'||!Number.isFinite(v))throw Error('Provide a finite value or null for unknown');};const pair=(p:P)=>{if(!Array.isArray(p)||p.length!==2)throw Error('Provide a two-dimensional value');p.forEach(finite);};const unit=(v:number|null)=>{if(v!==null){finite(v);if(v<0||v>1)throw Error('Ratio must be in 0–1 or null');}};const interval=(p:P)=>{pair(p);if(p[1]<=p[0])throw Error('Interval must increase');};

function afPoint(center:P,radius:number,angle:number,aspect:number):P {
  const point = polar(...center,radius,angle);
  return [aspect===1?point.x:center[0]+(point.x-center[0])*aspect,point.y];
}

function ellipticalArc(center:P,outer:number,inner:number,start:number,end:number,aspect:number) {
  if (aspect===1) return annularPath(...center,outer,inner,start,end);
  const [a,b,c,d] = [afPoint(center,outer,start,aspect), afPoint(center,outer,end,aspect),
    afPoint(center,inner,end,aspect), afPoint(center,inner,start,aspect)];
  const large = Number(end-start>180);
  return `M ${a.join(' ')} A ${outer*aspect} ${outer} 0 ${large} 1 ${b.join(' ')} L ${c.join(' ')} A ${inner*aspect} ${inner} 0 ${large} 0 ${d.join(' ')} Z`;
}

function strokeCorners(a:P,b:P,width:number):P[] {
  const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
  const nx=-dy*width/(2*length),ny=dx*width/(2*length);
  return [[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny],[b[0]-nx,b[1]-ny],[a[0]-nx,a[1]-ny]];
}
export function groupCopycatTargets(targets:CopycatTarget[],gap=400,capacity=200){
 finite(gap);if(gap<=0||!Number.isInteger(capacity)||capacity<1)throw Error('Spacing and capacity must be positive');if(!Array.isArray(targets))throw Error('targets must be an array');const sorted=targets.map(t=>{finite(t.position);if(t.difference!==null)finite(t.difference);return{...t};}).sort((a,b)=>a.position-b.position),groups:CopycatTarget[][]=[];
 for(const t of sorted){const g=groups.at(-1);if(!g||g.length>=capacity||t.position-g.at(-1)!.position>=gap)groups.push([t]);else g.push(t);}
 return groups.map(g=>{const known=g.filter(t=>t.difference!==null);return{start:g[0].position,end:g.at(-1)!.position,count:g.length,known:known.length,mean:known.length===g.length?known.reduce((s,t)=>s+t.difference!,0)/known.length:null};});
}
export function copycatExonFraction(span:P,exons:P[]|null){
 interval(span);if(exons===null)return null;if(!Array.isArray(exons))throw Error('Exons must be an interval array or null');const ranges=exons.map(e=>{interval(e);return[Math.max(span[0],e[0]),Math.min(span[1],e[1])]as P;}).filter(e=>e[1]>e[0]).sort((a,b)=>a[0]-b[0]);let end=-Infinity,total=0;for(const[a,b]of ranges){total+=Math.max(0,b-Math.max(a,end));end=Math.max(end,b);}return total/(span[1]-span[0]);
}
function validate(d:CopycatData){
 if(!d||!['display-estimate','call-data'].includes(d.inputKind)||!['call','alleles','length'].includes(d.mode)||!['presence','histogram','radius','sectors','rays'].includes(d.afEncoding))throw Error('Invalid Copycat input or encoding mode');[d.frame,d.center,d.afAngles,d.afCenter,d.bowCenter,d.lengthOrigin].forEach(pair);interval(d.lengthDomain);
 for(const v of[d.radius,d.coverageMax,d.afCountMax,d.afTotal,d.afThreshold,d.afInner,d.afOuter,d.afBand,d.afHole,d.bowRadius,d.bowWidth,d.bowThick,d.bowTickHeight,d.lengthRadius,d.lengthAngle,d.borderWidth,d.shadow])finite(v);
 if(d.frame.some(v=>v<=0)||d.radius<=0||d.coverageMax<=0||d.afCountMax<=0||d.afTotal<0||d.afThreshold<0||d.afInner<0||d.afOuter<=d.afInner||d.afBand<=0||d.afBand>180||d.afHole<0||d.bowRadius<=0||d.bowWidth<0||d.bowThick<0||d.bowTickHeight<0||d.lengthDomain[0]<=0||d.lengthRadius<=0||d.lengthAngle<=0||d.lengthAngle>=180||d.borderWidth<0||d.shadow<0||d.afAngles[0]===d.afAngles[1]||Math.abs(d.afAngles[1]-d.afAngles[0])>360)throw Error('Invalid display dimensions, threshold or range');
 for(const v of[d.afAspectRatio,d.afStrokeWidth])if(v!==undefined){finite(v);if(v<=0)throw Error('AF ellipse ratio and stroke width must be positive');}
 if(d.lengthShape!==undefined&&!['sector','triangle'].includes(d.lengthShape))throw Error('Invalid length shape');if(d.lengthTilt!==undefined)finite(d.lengthTilt);if(d.afBackdropRadius!==undefined){finite(d.afBackdropRadius);if(d.afBackdropRadius<=0)throw Error('AF background radius must be positive');}if(d.softness!==undefined){finite(d.softness);if(d.softness<0)throw Error('Blur size must be nonnegative');}if(d.groove!==undefined&&typeof d.groove!=='boolean')throw Error('Invalid border toggle');if(d.coverageBarRatio!==undefined){unit(d.coverageBarRatio);if(!d.coverageBarRatio)throw Error('Bar width ratio must be positive');}
 for(const v of[d.empty,d.expanded,d.afBackground,d.bowTicks])if(typeof v!=='boolean')throw Error('Display flag must be Boolean');if(d.geneCovered!==null&&typeof d.geneCovered!=='boolean')throw Error('Gene status must be Boolean or null');unit(d.exonFraction);if(d.geneCovered===false&&d.exonFraction!==null&&d.exonFraction>0)throw Error('Exon coverage conflicts with absent gene status');
 if(!Array.isArray(d.coverage)||!Array.isArray(d.alleles)||!Array.isArray(d.coverageFrame)||d.coverageFrame.length!==4)throw Error('Invalid coverage or AF array');d.coverage.forEach(v=>{if(v!==null)finite(v);});d.coverageFrame.forEach(finite);if(d.coverageFrame[2]<=0||d.coverageFrame[3]<0)throw Error('Invalid coverage bar dimensions');for(const a of d.alleles){unit(a.fraction);if(a.angularSpan!==undefined){finite(a.angularSpan);if(a.angularSpan<=0||a.angularSpan>180)throw Error('Invalid AF sector sweep');}if(a.count!==null){finite(a.count);if(a.count<0)throw Error('AF counts must be nonnegative');}}
 for(const v of[d.length,d.comparisonLength])if(v!==null){finite(v);if(v<0)throw Error('Length cannot be negative');}for(const c of Object.values(d.palette??{}))if(!/^#[\da-f]{6}$/i.test(c))throw Error('Colors must use #RRGGBB');for(const k of['positive','negative','af','afBackground','bow','background','border','length','difference'])if(!d.palette[k as keyof CopycatData['palette']])throw Error('Missing color scheme');
}
export function copycatGeometry(d:CopycatData){
 validate(d);const paths:{d:string;fill:string;role:string}[]=[],bars:{x:number;y:number;width:number;height:number;fill:string}[]=[],circles:{cx:number;cy:number;r:number;fill:string;stroke:string;strokeWidth:number;shadow:boolean;role:string}[]=[],unknown:P[]=[],support:P[]=[];let lengthRadii:number[]=[];
 const addArc=(center:P,outer:number,inner:number,start:number,end:number,fill:string,role:string,aspect=1)=>{if(end<=start||outer<=0)return;paths.push({d:ellipticalArc(center,outer,Math.max(0,inner),start,end,aspect),fill,role});for(let i=0;i<=40;i++){support.push(afPoint(center,outer,start+(end-start)*i/40,aspect));}support.push(center);};const mark=(p:P)=>{unknown.push(p);support.push([p[0]-10,p[1]-10],[p[0]+10,p[1]+10]);};
 if(!d.empty){
  if(d.mode==='call'){
   circles.push({cx:d.center[0],cy:d.center[1],r:d.radius,fill:d.palette.background,stroke:d.palette.border,strokeWidth:d.borderWidth,shadow:d.shadow>0,role:'background'});support.push([d.center[0]-d.radius,d.center[1]-d.radius],[d.center[0]+d.radius,d.center[1]+d.radius]);
   if(d.geneCovered===null)mark([d.bowCenter[0],d.bowCenter[1]-d.bowRadius]);else if(d.geneCovered){
    addArc(d.bowCenter,d.bowRadius+d.bowWidth/2,d.bowRadius-d.bowWidth/2,180,360,d.palette.bow,'gene');if(d.exonFraction===null)mark([d.bowCenter[0],d.bowCenter[1]-d.bowRadius]);else if(d.exonFraction>0)addArc(d.bowCenter,d.bowRadius+d.bowThick/2,d.bowRadius-d.bowThick/2,270-90*d.exonFraction,270+90*d.exonFraction,d.palette.bow,'exon');
    if(d.bowTicks)for(let i=0;i<=5;i++)addArc(d.bowCenter,d.bowRadius+d.bowTickHeight/2,d.bowRadius-d.bowTickHeight/2,180+i*36-.573,180+i*36+.573,'#808080','tick');
   }
   const[x,y,w,h]=d.coverageFrame;for(const[i,v]of d.coverage.entries()){const width=w/Math.max(1,d.coverage.length),xx=x+i*width;if(v===null){mark([xx+width/2,y]);continue;}const value=Math.max(-1,Math.min(1,v/d.coverageMax)),height=Math.abs(value)*h,yy=y-Math.max(0,value)*h;bars.push({x:xx,y:yy,width:width*(d.coverageBarRatio??1),height,fill:v>0?d.palette.positive:d.palette.negative});support.push([xx,yy],[xx+width,yy+height]);}
  }
  if(d.mode==='call'||d.mode==='alleles'){
   const[begin,end]=d.afAngles,lo=Math.min(begin,end),hi=Math.max(begin,end),total=d.alleles.reduce((s,v)=>s+(v.count??0),0),aspect=d.afAspectRatio??1;if(d.afBackground)addArc(d.afCenter,d.afBackdropRadius??d.afOuter,d.afEncoding==='radius'?0:d.afInner,lo,hi,d.palette.afBackground,'af-background',aspect);let cumulative=0;
   for(const a of d.alleles){if(a.fraction===null||a.count===null){mark(d.afCenter);continue;}if(a.count<=d.afTotal*d.afThreshold)continue;
    if(d.afEncoding==='radius'){
     const width=total>0?(hi-lo)*a.count/total:0;addArc(d.afCenter,d.afOuter*a.fraction,0,lo+cumulative,lo+cumulative+width,d.palette.af,'af',aspect);cumulative+=width;
    }else{
     const angle=begin+(end-begin)*a.fraction;
     const outer=d.afEncoding==='histogram'?d.afInner+(d.afOuter-d.afInner)*Math.min(1,a.count/d.afCountMax):d.afOuter;
     if(d.afEncoding==='sectors' && a.angularSpan!==undefined){
       addArc(d.afCenter,outer,d.afInner,Math.max(lo,angle-a.angularSpan/2),Math.min(hi,angle+a.angularSpan/2),d.palette.af,'af',aspect);
     }else if(d.afStrokeWidth!==undefined && (d.afEncoding==='rays'||d.afEncoding==='histogram')){
       if(outer<=d.afInner)continue;
       const points=strokeCorners(afPoint(d.afCenter,d.afInner,angle,aspect),afPoint(d.afCenter,outer,angle,aspect),d.afStrokeWidth);
       paths.push({d:'M'+points.map(point=>point.join(' ')).join('L')+'Z',fill:d.palette.af,role:'af'});
       support.push(...points);
     }else addArc(d.afCenter,outer,d.afInner,angle,angle+d.afBand,d.palette.af,'af',aspect);
    }
   }
   if(d.afHole>0)addArc(d.afCenter,d.afHole,0,lo,hi,d.palette.afBackground,'af-hole',aspect);
  }
  if(d.mode==='length'){
   const radius=(v:number)=>v<=0?0:d.lengthRadius*Math.max(0,Math.min(1,(Math.log(v)-Math.log(d.lengthDomain[0]))/(Math.log(d.lengthDomain[1])-Math.log(d.lengthDomain[0]))));if(d.length===null)mark(d.lengthOrigin);else{lengthRadii=[radius(d.length)];if(d.comparisonLength!==null)lengthRadii.push(radius(d.comparisonLength));const sorted=[...lengthRadii].sort((a,b)=>b-a);for(const[i,r]of sorted.entries()){
 const fill=sorted.length===2&&i===0?d.palette.difference:d.palette.length,tilt=d.lengthTilt??0;
 if(d.lengthShape==='triangle'){
  const t=tilt*Math.PI/180,c=Math.cos(t),sn=Math.sin(t),at=(x:number,y:number):P=>[d.lengthOrigin[0]+c*x-sn*y,d.lengthOrigin[1]+sn*x+c*y],points=[d.lengthOrigin,at(r,-r*Math.tan(d.lengthAngle*Math.PI/180)),at(r,0)];if(r>0){paths.push({d:'M'+points.map(p=>p.join(' ')).join('L')+'Z',fill,role:'length'});support.push(...points);}
 }else addArc(d.lengthOrigin,r,0,tilt-d.lengthAngle,tilt,fill,'length');
}}
  }
 }
 const pad=Math.max(d.borderWidth,d.shadow*4,(d.softness??0)*4,1),l=Math.min(0,...support.map(p=>p[0]-pad)),t=Math.min(0,...support.map(p=>p[1]-pad)),r=Math.max(d.frame[0],...support.map(p=>p[0]+pad)),b=Math.max(d.frame[1],...support.map(p=>p[1]+pad)),bounds:[number,number,number,number]=[l,t,r-l,b-t];return{paths,bars,circles,unknown,lengthRadii,bounds,viewBox:bounds.join(' '),status:d.empty?'empty':unknown.length?'unknown':'ready'};
}
export function copycatFromRecord(base:CopycatData,record:CopycatRecord|null,options:{gap?:number;maxTargets?:number;afBins?:number;coverageMax?:number;comparisonInterval?:P}={}):CopycatData{
 validate(base);const d=structuredClone(base);d.inputKind='call-data';d.record=record===null?null:structuredClone(record);d.empty=record===null;d.coverage=[];d.alleles=[];d.afTotal=0;d.afCountMax=1;d.geneCovered=null;d.exonFraction=null;d.length=null;d.comparisonLength=null;d.statistics=null;if(record===null)return d;
 interval(record.interval);for(const ranges of[record.genes,record.exons]){if(ranges!==null){if(!Array.isArray(ranges))throw Error('Genes and exons require interval arrays or null');ranges.forEach(interval);}}if(d.mode==='call')d.afThreshold=base.expanded?1/100:1/30;const n=options.afBins??20;if(!Number.isInteger(n)||n<1||n>10000)throw Error('Invalid AF bin count');
 const bins=record.targets===null?null:groupCopycatTargets(record.targets,options.gap??400,options.maxTargets??200);if(record.targets?.some(t=>t.position<record.interval[0]||t.position>=record.interval[1]))throw Error('target must lie inside the half-open call interval');const means=bins?.map(b=>b.mean)??[null];if(!base.expanded&&means.length>5){for(let i=0;i<5;i++){const v=means.slice(Math.floor(i*means.length/5),Math.floor((i+1)*means.length/5));d.coverage.push(v.some(x=>x===null)?null:v.reduce<number>((s,x)=>s+x!,0)/v.length);}}else d.coverage=means;
 const known=d.coverage.filter(v=>v!==null)as number[];d.coverageMax=options.coverageMax??Math.max(1,...known.map(Math.abs));d.exonFraction=copycatExonFraction(record.interval,record.exons);d.geneCovered=d.exonFraction!==null&&d.exonFraction>0?true:record.genes===null?null:record.genes.some(([a,b])=>a<record.interval[1]&&b>record.interval[0]);d.length=record.interval[1]-record.interval[0];if(options.comparisonInterval!==undefined){interval(options.comparisonInterval);d.comparisonLength=options.comparisonInterval[1]-options.comparisonInterval[0];}
 let missing=0;if(record.alleles===null){d.alleles=[{fraction:null,count:null}];d.afTotal=0;d.afCountMax=1;}else{
  if(!Array.isArray(record.alleles))throw Error('AF must be an array or null');const counts=Array(n).fill(0)as number[];for(const f of record.alleles){unit(f);if(f===null){missing++;continue;}counts[Math.min(n-1,Math.floor(f*n))]++;}d.afTotal=record.alleles.length-missing;d.afCountMax=Math.max(1,...counts);d.alleles=counts.map((count,i)=>({fraction:i/n,count}));if(missing)d.alleles.push({fraction:null,count:null});
 }
 d.statistics={afBinCount:n,coverageBins:bins,afMissing:missing,coverageClipped:d.coverage.map(v=>v!==null&&Math.abs(v)>d.coverageMax),lengthClipped:d.length<d.lengthDomain[0]||d.length>d.lengthDomain[1],binning:{gap:options.gap??400,maxTargets:options.maxTargets??200,gapComparison:'strict-less',positionDistance:'consecutive-target-starts'}};copycatGeometry(d);return d;
}
