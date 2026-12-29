/* EventCrumb visual-channel and upper-median conventions checked against
 * https://github.com/skku-idclab/HyPockeTuner/tree/d4bf5af30dcb90def074a330d3a46a58e3d3695d
 * Independent Vue/TS implementation; source metrics and palette configuration are not recovered.
MIT License

Copyright (c) 2026 Donghee Hong, Bongshin Lee, Jinwook Seo, Jaemin Jo

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/
import{agentVisColor}from'../_shared/agent-vis.ts';
export type EventcrumbTrialRecord={kind:'trial';id:string;label:string;status:'completed'|'running'|'paused';metric:number|null;improver:boolean|null;user:boolean;progress:{done:number;total:number}|null}|{kind:'collapsed';id:string;trials:{id:string;metric:number|null}[]|null}|{kind:'queue';id:string;trialIds:string[]|null};
export interface EventcrumbTrialOptions{metricDomain:[number,number];metricRamp:{at:number;color:string}[];direction:'higher'|'lower';digits:number}
export interface EventcrumbAuthorDemo {
 record: EventcrumbTrialRecord;
 options: EventcrumbTrialOptions;
}
export interface EventcrumbTrialDisplay{mode:'trial'|'collapsed'|'queue';header:string;status:'completed'|'running'|'paused'|'queued'|'unknown';fills:string[];value:string;suffix:string;progressFraction:number|null;activityFraction:number|null;user:boolean}
export interface EventcrumbTrialData{
 inputKind:'display-proxy'|'record';frame:[number,number];display:EventcrumbTrialDisplay;record:EventcrumbTrialRecord|null;options:EventcrumbTrialOptions|null;
 layout:{x:number;y:number;width:number;height:number;headerHeight:number;corner:number;layerStep:[number,number];headerBaseline?:number;valueBaseline?:number;headerOffsetX?:number;valueOffsetX?:number;headerWidth?:number;valueWidth?:number;suffixWidth?:number;textGap?:number};
 style:{background:string;header:string;border:string;borderWidth:number;headerText:string;valueText:string;progress:string;progressAccent:string;paused:string;queued:string;unknown:string;headerSize:number;valueSize:number;suffixSize:number;font:string;valueFont?:string;valueItalic:boolean;opacity:number;softness:number};
 reference?:[number,number,number,number];atlasSize?:[number,number];sourceEvidence?:any;authorDemo?:EventcrumbAuthorDemo;
}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v),rgb=(v:unknown)=>typeof v==='string'&&/^#[a-f\d]{6}$/i.test(v),id=(v:unknown)=>typeof v==='string'&&!!v.trim(),text=(v:unknown)=>typeof v==='string';
function validOptions(o:EventcrumbTrialOptions|null):asserts o is EventcrumbTrialOptions{if(!o||!Array.isArray(o.metricDomain)||o.metricDomain.length!==2||!o.metricDomain.every(finite)||o.metricDomain[1]<=o.metricDomain[0]||!finite(o.metricDomain[1]-o.metricDomain[0])||!['higher','lower'].includes(o.direction)||!Number.isInteger(o.digits)||o.digits<0||o.digits>10||!Array.isArray(o.metricRamp)||o.metricRamp.length<2||o.metricRamp[0]?.at!==0||o.metricRamp.at(-1)?.at!==1||o.metricRamp.some((p,i)=>!p||!finite(p.at)||p.at<0||p.at>1||!rgb(p.color)||i>0&&p.at<=o.metricRamp[i-1]!.at))throw Error('Specify a shared metric domain, strictly increasing RGB ramp from 0 to 1, optimization direction and 0–10 decimal places.');}
export function eventcrumbTrialGeometry(d:EventcrumbTrialData){
 if(!d||!['display-proxy','record'].includes(d.inputKind)||!Array.isArray(d.frame)||d.frame.length!==2||!d.frame.every(x=>finite(x)&&x>0))throw Error('Invalid canvas and input mode.');
 const l=d.layout,s=d.style;if(!l||![l.x,l.y,l.width,l.height,l.headerHeight,l.corner].every(finite)||l.width<=0||l.height<=0||l.headerHeight<=0||l.headerHeight>=l.height||l.corner<0||l.corner>Math.min(l.width,l.height)/2||!Array.isArray(l.layerStep)||l.layerStep.length!==2||!l.layerStep.every(finite)||!s||!['background','header','border','headerText','valueText','progress','progressAccent','paused','queued','unknown'].every(k=>rgb(s[k as keyof typeof s]))||![s.borderWidth,s.softness].every(v=>finite(v)&&v>=0)||![s.headerSize,s.valueSize,s.suffixSize].every(v=>finite(v)&&v>0)||!finite(s.opacity)||s.opacity<0||s.opacity>1||typeof s.valueItalic!=='boolean'||!id(s.font))throw Error('Invalid card, layer offset, font or style.');
 for(const k of['headerBaseline','valueBaseline','headerOffsetX','valueOffsetX','headerWidth','valueWidth','suffixWidth','textGap']as const){const v=l[k];if(v!==undefined&&(!finite(v)||k.endsWith('Width')&&v<=0||k==='textGap'&&v<0))throw Error('Text position and width require explicit finite scales.');}
 let a:EventcrumbTrialDisplay,status:'display-estimate'|'observed'|'unknown'|'empty'='display-estimate',statistics:{minimum:number;median:number;maximum:number}|null=null,cardMetrics:(number|null)[]=[],unknownMetric=false;
 if(d.inputKind==='display-proxy'){
  if(d.record!==null||d.options!==null)throw Error('Display estimates cannot include unverified trial records.');a={...d.display,fills:[...d.display.fills]};
 }else{
  validOptions(d.options);const o=d.options,r=d.record;status='observed';
  const score=(v:number|null)=>{if(v!==null&&(!finite(v)||v<o.metricDomain[0]||v>o.metricDomain[1]))throw Error('Invalid metric or value outside shared range. No automatic clipping.');};
  const colour=(v:number)=>{let t=(v-o.metricDomain[0])/(o.metricDomain[1]-o.metricDomain[0]);if(o.direction==='lower')t=1-t;return agentVisColor(o.metricRamp,t);};
  a={mode:'trial',header:'?',status:'unknown',fills:[s.unknown],value:'?',suffix:'',progressFraction:null,activityFraction:null,user:false};
  if(r===null)status='unknown';else{
   if(!r||!id(r.id))throw Error('New record requires ID. Use null for an unknown record.');
   if(r.kind==='trial'){
    if(!id(r.label)||!['completed','running','paused'].includes(r.status)||typeof r.user!=='boolean'||!(r.improver===null||typeof r.improver==='boolean'))throw Error('Specify trial label, execution status, improvement and user flags.');score(r.metric);
    if(r.progress!==null&&(!r.progress||!Number.isSafeInteger(r.progress.done)||!Number.isSafeInteger(r.progress.total)||r.progress.total<=0||r.progress.done<0||r.progress.done>r.progress.total))throw Error('Progress requires a nonnegative safe integer done and a positive total with done ≤ total. Use null for unknown.');
    a.header=r.user?'User':r.label;a.status=r.status;a.user=r.user;
    if(r.status==='completed'){
     a.fills=[r.metric===null?s.unknown:colour(r.metric)];cardMetrics=[r.metric];a.value=r.metric===null||r.improver===null?'?':r.improver?r.metric.toFixed(o.digits):'';if(r.metric===null||r.improver===null)status='unknown';
    }else if(r.status==='paused'){a.fills=[s.paused];a.value='Paused';}
    else{a.fills=[s.header];a.progressFraction=r.progress===null?null:r.progress.done/r.progress.total;a.activityFraction=.4;a.value=r.progress===null?'? / ?':`${r.progress.done} / ${r.progress.total}`;if(r.progress===null)status='unknown';}
   }else if(r.kind==='collapsed'){
    a.mode='collapsed';a.header='Collapsed';a.status='completed';a.suffix='trials';
    if(r.trials===null){a.value='?';a.fills=[s.unknown];status='unknown';unknownMetric=true;}
    else{
     if(!Array.isArray(r.trials)||r.trials.some(t=>!t||!id(t.id))||new Set(r.trials.map(t=>t.id)).size!==r.trials.length)throw Error('Collapsed members must be a unique ID array or null.');r.trials.forEach(t=>score(t.metric));a.value=String(r.trials.length);a.suffix=r.trials.length===1?'trial':'trials';
     if(!r.trials.length){status='empty';a.fills=[s.unknown];}
     else if(r.trials.some(t=>t.metric===null)){status='unknown';a.fills=Array(Math.min(3,r.trials.length)).fill(s.unknown);unknownMetric=true;}
     else{const values=r.trials.map(t=>t.metric!).sort((a,b)=>a-b),n=values.length,median=values[Math.floor(n/2)]!;statistics={minimum:values[0]!,median,maximum:values[n-1]!};cardMetrics=n===1?[values[0]!]:n===2?[values[1]!,values[0]!]:[statistics.maximum,median,statistics.minimum];if(o.direction==='lower')cardMetrics.reverse();a.fills=cardMetrics.map(v=>colour(v!));}
    }
   }else if(r.kind==='queue'){
    a.mode='queue';a.header='Queued';a.status='queued';a.suffix='trials';
    if(r.trialIds===null){a.value='?';a.fills=[s.queued];status='unknown';}
    else{if(!Array.isArray(r.trialIds)||r.trialIds.some(t=>!id(t))||new Set(r.trialIds).size!==r.trialIds.length)throw Error('Cohort member IDs must be unique to avoid double counting.');a.value=String(r.trialIds.length);a.suffix=r.trialIds.length===1?'trial':'trials';a.fills=Array.from({length:Math.max(1,Math.min(3,r.trialIds.length))},(_,i)=>i===0?s.queued:s.header);if(!r.trialIds.length)status='empty';}
   }else throw Error('Record type must be trial, collapsed or queue.');
  }
 }
 if(!a||!['trial','collapsed','queue'].includes(a.mode)||!text(a.header)||!text(a.value)||!text(a.suffix)||!['completed','running','paused','queued','unknown'].includes(a.status)||!Array.isArray(a.fills)||a.fills.length<1||a.fills.length>3||!a.fills.every(rgb)||typeof a.user!=='boolean'||[a.progressFraction,a.activityFraction].some(v=>v!==null&&(!finite(v)||v<0||v>1)))throw Error('Invalid card layer, label or progress fraction.');
 const cards=a.fills.map((fill,i)=>({index:i,x:l.x+i*l.layerStep[0],y:l.y+i*l.layerStep[1],width:l.width,height:l.height,fill}));
 const headerX=l.x+l.width/2+(l.headerOffsetX??0),valueOffset=l.valueOffsetX??0;
 const valueWidth=l.valueWidth??a.value.length*s.valueSize*.56,suffixWidth=l.suffixWidth??a.suffix.length*s.suffixSize*.48,gap=a.suffix?(l.textGap??5):0,total=valueWidth+(a.suffix?suffixWidth+gap:0),left=l.x+(l.width-total)/2,valueX=(a.suffix?left+valueWidth/2:l.x+l.width/2)+valueOffset,suffixX=left+valueWidth+gap+suffixWidth/2+valueOffset,headerY=l.y+(l.headerBaseline??l.headerHeight*.8),valueY=l.y+(l.valueBaseline??(l.headerHeight+(l.height-l.headerHeight)*.75));
 const band=a.user?{x:Math.max(0,l.x-l.width*.13),y:l.y,width:Math.min(d.frame[0],l.x+l.width*1.13)-Math.max(0,l.x-l.width*.13),height:l.height,color:'#e8eff5'}:null;
 const markers=unknownMetric?[{channel:'metric',text:'?',x:l.x+l.width-8,y:l.y+l.headerHeight+10}]:[];
 const points=cards.flatMap(c=>[{x:c.x,y:c.y},{x:c.x+c.width,y:c.y+c.height}]);const headerExtent=l.headerWidth??a.header.length*s.headerSize*.6;points.push({x:headerX-headerExtent/2,y:headerY-s.headerSize},{x:headerX+headerExtent/2,y:headerY+s.headerSize*.2},{x:valueX-valueWidth/2,y:valueY-s.valueSize},{x:valueX+valueWidth/2,y:valueY+s.valueSize*.2});if(a.suffix)points.push({x:suffixX-suffixWidth/2,y:valueY-s.suffixSize},{x:suffixX+suffixWidth/2,y:valueY+s.suffixSize*.2});const pad=s.borderWidth/2+3*s.softness+1,leftView=Math.min(0,...points.map(p=>p.x-pad)),topView=Math.min(0,...points.map(p=>p.y-pad)),right=Math.max(d.frame[0],...points.map(p=>p.x+pad)),bottom=Math.max(d.frame[1],...points.map(p=>p.y+pad)),viewBox:[number,number,number,number]=[leftView,topView,right-leftView,bottom-topView];if(!viewBox.every(finite))throw Error('Card layout exceeds finite coordinates.');
 return{...a,status,executionState:a.status,cards,statistics,cardMetrics,markers,dashed:a.status==='paused',headerX,headerY,valueY,valueX,suffixX,band,viewBox};
}
export function eventcrumbTrialFromRecord(base:EventcrumbTrialData,record:EventcrumbTrialRecord|null,options:EventcrumbTrialOptions):EventcrumbTrialData{const d={...structuredClone(base),inputKind:'record' as const,record:structuredClone(record),options:structuredClone(options)};for(const k of['headerWidth','valueWidth','suffixWidth']as const)delete d.layout[k];const g=eventcrumbTrialGeometry(d);d.style.valueItalic=g.mode!=='trial';const front=g.cards[0]!.fill,light=[1,3,5].reduce((sum,i)=>sum+parseInt(front.slice(i,i+2),16),0)/3;d.style.valueText=g.mode==='queue'?'#ffffff':g.mode==='trial'&&g.status!=='observed'||g.status==='unknown'||g.value==='Paused'||g.progressFraction!==null?'#6d7480':light>170?'#6d7480':'#ffffff';return d;}
