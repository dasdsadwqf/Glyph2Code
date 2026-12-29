import {agentVisColor} from '../_shared/agent-vis.ts';
export interface PictureScoreCell {id:string;bins:{score:number;count:number}[]|null;conceptMatch:boolean|null;coLocated:boolean|null}
export interface PictureScoreRecord {id:string;cells:PictureScoreCell[]}
export interface PictureScoreOptions {countReference:number;heightAtReference:number;heightMapping:'linear'|'log1p';scoreDomain:[number,number]}
export interface PictureScoreData {
  inputKind:'display-proxy'|'record';frame:[number,number];
  display:{cells:{id:string;bands:{height:number;color:string}[];underline:boolean;triangle:boolean;triangleGap:number}[]};
  record:PictureScoreRecord|null;options:PictureScoreOptions|null;
  layout:{left:number;width:number;step:number;baseline:number;triangleWidth:number;triangleHeight:number;triangleGap:number;underlineOffset:number;underlineHeight:number;strokeWidth:number};
  ramp:{at:number;color:string}[];stroke:string;triangleStroke:string;softness:number;stateSize:number;
  reference?:[number,number,number,number];atlasSize?:[number,number];sourceEvidence?:any;
}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const identity=(v:unknown)=>typeof v==='string'&&!!v.trim();
const rgb=(v:unknown)=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v);
const flag=(v:unknown)=>v===null||typeof v==='boolean';
function optionsValid(o:PictureScoreOptions|null):asserts o is PictureScoreOptions {if(!o||![o.countReference,o.heightAtReference].every(v=>finite(v)&&v>0)||!['linear','log1p'].includes(o.heightMapping)||!Array.isArray(o.scoreDomain)||o.scoreDomain.length!==2||!o.scoreDomain.every(finite)||o.scoreDomain[1]<=o.scoreDomain[0]||!finite(o.scoreDomain[1]-o.scoreDomain[0]))throw Error('Specify positive shared references for count and height, linear or log1p height mapping and a valid score domain.');}
export function pictureScoreGeometry(d:PictureScoreData){
  if(!d||!['display-proxy','record'].includes(d.inputKind)||!Array.isArray(d.frame)||d.frame.length!==2||!d.frame.every(v=>finite(v)&&v>0)||!finite(d.softness)||d.softness<0||!finite(d.stateSize)||d.stateSize<=0||![d.stroke,d.triangleStroke].every(rgb))throw Error('Invalid canvas, mode, state label scale, blur or RGB value.');
  const l=d.layout;if(!l||!['left','width','step','baseline','triangleWidth','triangleHeight','triangleGap','underlineOffset','underlineHeight','strokeWidth'].every(k=>finite(l[k as keyof typeof l]))||l.width<=0||l.step<=0||l.triangleWidth<=0||l.triangleHeight<=0||l.underlineHeight<=0||Math.min(l.triangleGap,l.underlineOffset,l.strokeWidth)<0)throw Error('Invalid interval column width, spacing, baseline, triangle or underline style.');
  if(!Array.isArray(d.ramp)||d.ramp.length<2||d.ramp[0]?.at!==0||d.ramp.at(-1)?.at!==1||d.ramp.some((p,i)=>!p||!finite(p.at)||p.at<0||p.at>1||!rgb(p.color)||i>0&&p.at<=d.ramp[i-1]!.at))throw Error('Color ramp stops must increase strictly from 0 to 1 with explicit RGB values.');
  type Band={height:number;color:string;score:number|null;count:number|null};
  type Cell={id:string;bands:Band[];underline:boolean|null;triangle:boolean|null;triangleGap:number;height:number|null;totalCount:number|null;state:'display-estimate'|'observed'|'unknown'|'empty'};
  let rows:Cell[]=[],status:'display-estimate'|'observed'|'unknown'|'empty'='display-estimate';
  if(d.inputKind==='display-proxy'){
    if(d.record!==null||d.options!==null||!d.display||!Array.isArray(d.display.cells)||!d.display.cells.length)throw Error('Default display estimates require interval bars and null record/options. Do not silently ignore supplied statistics.');
    rows=d.display.cells.map(c=>{if(!c||!identity(c.id)||!Array.isArray(c.bands)||!c.bands.length||!c.bands.every(b=>b&&finite(b.height)&&b.height>0&&rgb(b.color))||typeof c.underline!=='boolean'||typeof c.triangle!=='boolean'||!finite(c.triangleGap)||c.triangleGap<0)throw Error('Each displayed interval needs an ID, positive layer height, RGB color and the marks shown. Do not reconstruct unknown raw statistics.');const bands=c.bands.map(b=>({...b,score:null,count:null}));return{id:c.id,bands,underline:c.underline,triangle:c.triangle,triangleGap:c.triangleGap,height:bands.reduce((s,b)=>s+b.height,0),totalCount:null,state:'display-estimate'};});
  }else{
    optionsValid(d.options);const o=d.options,r=d.record;status='observed';
    if(r===null)status='unknown';
    else{
      if(!r||!identity(r.id)||!Array.isArray(r.cells))throw Error('Provide a record ID and interval array. Use null for an entirely unknown record.');
      if(!r.cells.length)status='empty';
      rows=r.cells.map(c=>{
        if(!c||!identity(c.id)||!flag(c.conceptMatch)||!flag(c.coLocated)||!(c.bins===null||Array.isArray(c.bins)))throw Error('Interval requires an ID, bins array or null, and two Boolean or null matches.');
        if(c.bins===null)return{id:c.id,bands:[],underline:c.conceptMatch,triangle:c.coLocated,triangleGap:l.triangleGap,height:null,totalCount:null,state:'unknown'};
        const counts=new Map<number,number>();let total=0;
        for(const b of c.bins){if(!b||!finite(b.score)||b.score<o.scoreDomain[0]||b.score>o.scoreDomain[1]||!finite(b.count)||!Number.isSafeInteger(b.count)||b.count<0)throw Error('Scores must share a domain. Image counts must be nonnegative safe integers. Use null for missing columns.');total+=b.count;const merged=(counts.get(b.score)??0)+b.count;if(!Number.isSafeInteger(total)||!Number.isSafeInteger(merged))throw Error('Total image count exceeds safe integer range.');counts.set(b.score,merged);}
        if(total>o.countReference)throw Error('Image count exceeds common reference. No automatic expansion or clipping.');
        if(total===0&&(c.conceptMatch===true||c.coLocated===true))throw Error('An empty interval cannot also claim an image concept match or a co-location match.');
        const h=o.heightAtReference*(o.heightMapping==='linear'?total/o.countReference:Math.log1p(total)/Math.log1p(o.countReference));
        const bands=[...counts].filter(([,n])=>n>0).sort(([a],[b])=>b-a).map(([score,count])=>({score,count,height:h*(count/total),color:agentVisColor(d.ramp,(score-o.scoreDomain[0])/(o.scoreDomain[1]-o.scoreDomain[0]))}));
        return{id:c.id,bands,underline:c.conceptMatch,triangle:c.coLocated,triangleGap:l.triangleGap,height:h,totalCount:total,state:total?'observed':'empty'};
      });
    }
  }
  if(new Set(rows.map(c=>c.id)).size!==rows.length)throw Error('Interval IDs must be unique.');
  if(d.inputKind==='record'&&rows.length){if(rows.some(c=>c.state==='unknown'||c.underline===null||c.triangle===null))status='unknown';else if(rows.every(c=>c.state==='empty'))status='empty';}
  const markers:{cell:string|null;kind:'whole'|'histogram'|'concept'|'location';text:string;x:number;y:number}[]=[];
  if(!rows.length)markers.push({cell:null,kind:'whole',text:status==='unknown'?'?':'∅',x:l.left+l.width/2,y:l.baseline-d.stateSize});
  const cells=rows.map((c,i)=>{const x=l.left+i*l.step;let top=l.baseline;const bands=c.bands.map(b=>{top-=b.height;return{...b,x,y:top,width:l.width};});const topY=c.height===null?l.baseline-2*d.stateSize:top;
    const trianglePoints=c.triangle===true?[{x:x+l.width/2,y:topY-c.triangleGap},{x:x+(l.width-l.triangleWidth)/2,y:topY-c.triangleGap-l.triangleHeight},{x:x+(l.width+l.triangleWidth)/2,y:topY-c.triangleGap-l.triangleHeight}]:null;
    const underlineBox=c.underline===true?{x,y:l.baseline+l.underlineOffset,width:l.width,height:l.underlineHeight}:null;
    if(c.state==='unknown'||c.state==='empty')markers.push({cell:c.id,kind:'histogram',text:c.state==='unknown'?'?':'∅',x:x+l.width/2,y:l.baseline-d.stateSize});
    if(c.underline===null)markers.push({cell:c.id,kind:'concept',text:'?',x:x+l.width/2,y:l.baseline+l.underlineOffset+l.underlineHeight/2});
    if(c.triangle===null)markers.push({cell:c.id,kind:'location',text:'?',x:x+l.width/2,y:topY-c.triangleGap-l.triangleHeight/2});
    return{...c,x,bands,trianglePoints,underlineBox};
  });
  const points:{x:number;y:number}[]=[];for(const c of cells){for(const b of c.bands)points.push({x:b.x,y:b.y},{x:b.x+b.width,y:b.y+b.height});if(c.trianglePoints)points.push(...c.trianglePoints);if(c.underlineBox){const b=c.underlineBox;points.push({x:b.x,y:b.y},{x:b.x+b.width,y:b.y+b.height});}}for(const m of markers)points.push({x:m.x-d.stateSize,y:m.y-d.stateSize},{x:m.x+d.stateSize,y:m.y+d.stateSize});
  const pad=l.strokeWidth/2+3*d.softness+1,left=Math.min(0,...points.map(p=>p.x-pad)),top=Math.min(0,...points.map(p=>p.y-pad)),right=Math.max(d.frame[0],...points.map(p=>p.x+pad)),bottom=Math.max(d.frame[1],...points.map(p=>p.y+pad)),viewBox:[number,number,number,number]=[left,top,right-left,bottom-top];if(!viewBox.every(finite)||cells.some(c=>c.height!==null&&!finite(c.height)))throw Error('Display scale or total image height produced nonfinite geometry.');
  return{status,cells,markers,viewBox};
}
export function pictureScoreFromRecord(base:PictureScoreData,record:PictureScoreRecord|null,options:PictureScoreOptions):PictureScoreData {const d={...structuredClone(base),inputKind:'record' as const,record:structuredClone(record),options:structuredClone(options)};pictureScoreGeometry(d);return d;}
