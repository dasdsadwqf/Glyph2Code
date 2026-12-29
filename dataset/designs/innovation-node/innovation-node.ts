export interface InnovationNodeRecord {id:string;paperCount:number|null;meanPatentCitations:number|null}
export interface InnovationNodeOptions {countReference:number;citationReference:number;maxRadius:number}
export interface InnovationNodeData {
  inputKind:'display-proxy'|'record';frame:[number,number];center:[number,number];
  display:{radius:number|null;opacity:number|null;citations:'zero'|'positive'|'unknown';empty:boolean};
  record:InnovationNodeRecord|null;options:InnovationNodeOptions|null;
  tile:[number,number,number,number,number]|null;
  colors:{tile:string;fill:string;border:string;zero:string;unknown:string};
  borderWidth:number;zeroWidth:number;zeroDash:[number,number];zeroRotation:number;unknownRadius:number;softness:number;
  reference?:[number,number,number,number];atlasSize?:[number,number];sourceEvidence?:any;
}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
function checkOptions(o:InnovationNodeOptions|null):asserts o is InnovationNodeOptions {
  if(!o||!['countReference','citationReference','maxRadius'].every(k=>finite(o[k as keyof InnovationNodeOptions])&&o[k as keyof InnovationNodeOptions]>0))throw Error('Count, citation reference and maximum radius must be finite and positive.');
}
export function innovationNodeGeometry(d:InnovationNodeData){
  if(!d||!['display-proxy','record'].includes(d.inputKind))throw Error('Choose display estimate or statistical record mode explicitly.');
  if(!Array.isArray(d.frame)||d.frame.length!==2||!d.frame.every(v=>finite(v)&&v>0)||!Array.isArray(d.center)||d.center.length!==2||!d.center.every(finite))throw Error('Invalid viewport or center.');
  if(![d.borderWidth,d.zeroWidth,d.softness].every(v=>finite(v)&&v>=0)||!finite(d.zeroRotation)||!finite(d.unknownRadius)||d.unknownRadius<=0||!Array.isArray(d.zeroDash)||d.zeroDash.length!==2||!d.zeroDash.every(v=>finite(v)&&v>0))throw Error('Invalid stroke width, dash pattern, blur or unknown marker scale.');
  if(!d.colors||!['tile','fill','border','zero','unknown'].every(k=>typeof d.colors[k as keyof typeof d.colors]==='string'&&/^#[\da-f]{6}$/i.test(d.colors[k as keyof typeof d.colors])))throw Error('Specify explicit six-digit RGB colors.');
  if(d.tile!==null&&(!Array.isArray(d.tile)||d.tile.length!==5||!d.tile.every(finite)||d.tile[2]<=0||d.tile[3]<=0||d.tile[4]<0||d.tile[4]>Math.min(d.tile[2],d.tile[3])/2))throw Error('Invalid container position, size or corner radius.');
  let radius:number|null,opacity:number|null,citations:'zero'|'positive'|'unknown',empty=false;
  if(d.inputKind==='display-proxy'){
    if(d.record!==null||d.options!==null)throw Error('Display estimates cannot include ignored raw records or normalization parameters.');
    const p=d.display;if(!p||typeof p.empty!=='boolean'||!['zero','positive','unknown'].includes(p.citations)||!(p.radius===null||finite(p.radius)&&p.radius>=0)||!(p.opacity===null||finite(p.opacity)&&p.opacity>=0&&p.opacity<=1))throw Error('Invalid display radius, opacity or missing state.');
    radius=p.radius;opacity=p.opacity;citations=p.citations;empty=p.empty;
    if(empty&&(radius!==0||opacity!==null||citations!=='unknown')||!empty&&radius===0||citations==='zero'&&opacity!==0||citations==='positive'&&!(opacity!==null&&opacity>0)||citations==='unknown'&&opacity!==null)throw Error('Empty set, zero citations and unknown states are inconsistent.');
  }else{
    checkOptions(d.options);const o=d.options,r=d.record;
    if(r===null){radius=null;opacity=null;citations='unknown';}
    else{
      if(!r||typeof r.id!=='string'||!r.id.trim()||!(r.paperCount===null||finite(r.paperCount)&&Number.isSafeInteger(r.paperCount)&&r.paperCount>=0)||!(r.meanPatentCitations===null||finite(r.meanPatentCitations)&&r.meanPatentCitations>=0))throw Error('Supply a record ID, a nonnegative safe integer paper count or null and a finite nonnegative mean patent citation count or null.');
      if(r.paperCount!==null&&r.paperCount>o.countReference||r.meanPatentCitations!==null&&r.meanPatentCitations>o.citationReference)throw Error('Statistic exceeds the shared reference range. Automatic clipping is disabled.');
      if(r.paperCount===0&&r.meanPatentCitations!==null)throw Error('Mean citations are undefined for no papers. Use null.');
      empty=r.paperCount===0;radius=r.paperCount===null?null:o.maxRadius*Math.sqrt(r.paperCount/o.countReference);opacity=r.meanPatentCitations===null?null:r.meanPatentCitations/o.citationReference;citations=r.meanPatentCitations===null?'unknown':r.meanPatentCitations===0?'zero':'positive';
    }
  }
  const status=empty?'empty':radius===null||citations==='unknown'?'unknown':d.inputKind==='display-proxy'?'display-estimate':'observed';
  const extent=Math.max(radius??d.unknownRadius,d.unknownRadius)+Math.max(d.borderWidth,d.zeroWidth)/2+d.softness*4+1;
  const x=Math.min(0,d.center[0]-extent,d.tile?.[0]??0),y=Math.min(0,d.center[1]-extent,d.tile?.[1]??0);
  const right=Math.max(d.frame[0],d.center[0]+extent,d.tile?d.tile[0]+d.tile[2]:0),bottom=Math.max(d.frame[1],d.center[1]+extent,d.tile?d.tile[1]+d.tile[3]:0);
  const viewBox:[number,number,number,number]=[x,y,right-x,bottom-y];
  if(!viewBox.every(finite)||viewBox[2]<=0||viewBox[3]<=0)throw Error('Input scale overflows the viewport and prevents safe rendering.');
  return {status,radius,opacity,citations,empty,viewBox};
}
export function innovationNodeFromRecord(base:InnovationNodeData,record:InnovationNodeRecord|null,options:InnovationNodeOptions):InnovationNodeData{
  const data={...structuredClone(base),inputKind:'record' as const,record:structuredClone(record),options:structuredClone(options)};innovationNodeGeometry(data);return data;
}
