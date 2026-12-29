export interface ParallelTopicWeight{key:string;weight:number}
export interface ParallelTopicsRecord{documentId:string;topics:ParallelTopicWeight[]|null}
export interface ParallelTopicsOptions{inputMode:'weights'|'probabilities';topicColors:Record<string,string>;topicOrder?:string[]}
export interface ParallelTopicsData{inputKind:'display-proxy'|'record';frame:[number,number];center:[number,number];radius:number;startAngle:number;opacity:number;softness:number;background:string;emptyColor:string;stateWidth:number;documentId:string;topics:(ParallelTopicWeight&{color:string})[];record:ParallelTopicsRecord|null;options:ParallelTopicsOptions|null;reference?:number[];atlasSize?:number[];sourceEvidence?:any}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);const text=(v:unknown):v is string=>typeof v==='string'&&!!v.trim();const rgb=(v:unknown):v is string=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v);const pair=(v:unknown):v is[number,number]=>Array.isArray(v)&&v.length===2&&v.every(finite);
export function parallelTopicsFromRecord(base:ParallelTopicsData,record:ParallelTopicsRecord,options:ParallelTopicsOptions):ParallelTopicsData{const d={...base,inputKind:'record'as const,record:structuredClone(record),options:structuredClone(options)};parallelTopicsGeometry(d);return d;}
export function parallelTopicsGeometry(d:ParallelTopicsData){
 if(!d||!['display-proxy','record'].includes(d.inputKind)||!pair(d.frame)||d.frame.some(v=>v<=0)||!pair(d.center)||![d.radius,d.startAngle,d.opacity,d.softness,d.stateWidth].every(finite)||d.radius<=0||d.opacity<0||d.opacity>1||d.softness<0||d.stateWidth<0||![d.background,d.emptyColor].every(rgb))throw Error('Invalid topic canvas, disc, angle, opacity, softening or RGB');
 let documentId=d.documentId,topics=d.topics,unknown=false,probabilityMode=false;
 if(d.inputKind==='record'){
  const r=d.record,o=d.options;
  if(!r||!text(r.documentId)||!o||!['weights','probabilities'].includes(o.inputMode)||!o.topicColors||typeof o.topicColors!=='object'||Array.isArray(o.topicColors))throw Error('Specify document ID, topic weight or probability mode and explicit palette');documentId=r.documentId;probabilityMode=o.inputMode==='probabilities';
  if(r.topics===null){unknown=true;topics=[];}else{
   if(!Array.isArray(r.topics))throw Error('Topics must be an array or null for an unknown collection');
   topics=r.topics.map(t=>{if(!t||!text(t.key)||!finite(t.weight)||t.weight<0||!Object.hasOwn(o.topicColors,t.key)||!rgb(o.topicColors[t.key]))throw Error('Require topic keys, finite nonnegative weights and an explicit RGB palette');return{...t,color:o.topicColors[t.key]!};});
   if(o.topicOrder!==undefined){if(!Array.isArray(o.topicOrder)||o.topicOrder.length!==topics.length||o.topicOrder.some(key=>!text(key))||new Set(o.topicOrder).size!==topics.length||o.topicOrder.some(key=>!topics.some(t=>t.key===key)))throw Error('Include every current topic exactly once in topic order');const map=new Map(topics.map(t=>[t.key,t]));topics=o.topicOrder.map(key=>map.get(key)!);}
  }
 }
 if(!text(documentId)||!Array.isArray(topics))throw Error('Invalid document display ID or topic list');const seen=new Set<string>();for(const t of topics){if(!t||!text(t.key)||seen.has(t.key)||!finite(t.weight)||t.weight<0||!rgb(t.color))throw Error('Require unique topic keys, finite nonnegative weights and RGB colors');seen.add(t.key);}
 const max=topics.reduce((m,t)=>Math.max(m,t.weight),0),scaled=topics.map(t=>max>0?t.weight/max:0),sum=scaled.reduce((s,v)=>s+v,0);
 if(probabilityMode&&topics.length&&(topics.some(t=>t.weight>1)||Math.abs(max*sum-1)>1e-8))throw Error('In probability mode values must be in 0–1 and sum to 1. Use weights mode for arbitrary weights');
 const slices=topics.map((t,i)=>({key:t.key,weight:sum>0?scaled[i]!/sum:0,color:t.color}));if(slices.some((s,i)=>topics[i]!.weight>0&&s.weight===0))throw Error('Weight range exceeds double precision. Positive weights cannot silently become 0');
 const positive=slices.filter(s=>s.weight>0),observed=d.inputKind==='record'&&!unknown&&sum>0,entropy=positive.reduce((s,t)=>s-t.weight*Math.log2(t.weight),0),status=unknown?'unknown':sum===0?'empty':d.inputKind==='record'?'observed':'display-estimate';
 const[cx,cy]=d.center,pad=d.stateWidth/2+3*d.softness+1,minX=Math.min(0,cx-d.radius-pad),minY=Math.min(0,cy-d.radius-pad),maxX=Math.max(d.frame[0],cx+d.radius+pad),maxY=Math.max(d.frame[1],cy+d.radius+pad);
 return{documentId,slices,status,activeTopicCount:unknown||d.inputKind==='display-proxy'?null:positive.length,displaySectorCount:positive.length,hasDistribution:sum>0,entropyBits:observed?entropy:null,maxProbability:observed?Math.max(...slices.map(t=>t.weight)):null,displayEntropyBits:sum>0?entropy:null,pieTransform:`translate(${cx} ${cy}) rotate(${d.startAngle+90}) scale(${d.radius/48}) translate(-50 -50)`,viewBox:[minX,minY,maxX-minX,maxY-minY]as[number,number,number,number]};
}
