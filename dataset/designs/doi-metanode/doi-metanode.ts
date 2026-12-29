import {polar} from '../_shared/smartadp.ts';
export interface DoiMetaRecord {id:string;nodeCount:number|null;edgeCount:number|null}
export interface DoiMetaOptions {maxNodes:number;boundaryPolicy:'mark-undefined'|'zero-and-clique'}
export interface DoiMetaData {
  inputKind:'display-proxy'|'record';frame:[number,number];center:[number,number];radius:number;
  display:{upperAngle:number;lowerRatio:number};record:DoiMetaRecord|null;options:DoiMetaOptions|null;
  upperDirection:number;lowerDirection:number;stroke:string;fill:string;background:string;strokeWidth:number;softness:number;stateRadius:number;
  reference?:[number,number,number,number];atlasSize?:[number,number];sourceEvidence?:any;
}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const count=(v:unknown):v is number=>finite(v)&&Number.isSafeInteger(v)&&v>=0;
const text=(v:unknown)=>typeof v==='string'&&!!v.trim();
const possible=(n:number)=>BigInt(n)*(BigInt(n)-1n)/2n;
function optionsValid(o:DoiMetaOptions|null):asserts o is DoiMetaOptions {if(!o||!count(o.maxNodes)||o.maxNodes<2||!['mark-undefined','zero-and-clique'].includes(o.boundaryPolicy))throw Error('Specify shared maxNodes of at least 2 and boundary policy mark-undefined or zero-and-clique.');}
function sector(cx:number,cy:number,r:number,direction:number,angle:number){
  if(r===0||angle===0)return '';const dir=direction%360,a=polar(cx,cy,r,dir-angle/2),b=polar(cx,cy,r,dir+angle/2);
  return `M ${cx} ${cy} L ${a.x} ${a.y} A ${r} ${r} 0 ${angle>180?1:0} 1 ${b.x} ${b.y} Z`;
}
export function doiMetaGeometry(d:DoiMetaData){
  if(!d||!['display-proxy','record'].includes(d.inputKind)||!Array.isArray(d.frame)||d.frame.length!==2||!d.frame.every(v=>finite(v)&&v>0)||!Array.isArray(d.center)||d.center.length!==2||!d.center.every(finite)||![d.radius,d.upperDirection,d.lowerDirection,d.strokeWidth,d.softness,d.stateRadius].every(finite)||d.radius<=0||d.stateRadius<=0||d.strokeWidth<0||d.softness<0||![d.stroke,d.fill,d.background].every(v=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v)))throw Error('Invalid canvas, center, radius, angle, stroke width or RGB style.');
  let upperAngle:number|null=null,lowerRatio:number|null=null,nodeCount:number|null=null,edgeCount:number|null=null,possibleEdges:string|null=null;
  let upperState:'observed'|'unknown'='observed',lowerState:'observed'|'unknown'|'undefined'='observed',status:'display-estimate'|'observed'|'unknown'|'empty'='display-estimate';
  if(d.inputKind==='display-proxy'){
    if(d.record!==null||d.options!==null||!d.display||!finite(d.display.upperAngle)||d.display.upperAngle<0||d.display.upperAngle>180||!finite(d.display.lowerRatio)||d.display.lowerRatio<0||d.display.lowerRatio>1)throw Error('Default display angles must be in 0–180, radius ratios in 0–1 and record/options null. Do not silently ignore supplied statistics.');
    upperAngle=d.display.upperAngle;lowerRatio=d.display.lowerRatio;
  }else{
    optionsValid(d.options);const o=d.options,r=d.record;status='observed';
    if(r===null){upperState='unknown';lowerState='unknown';status='unknown';}
    else{
      if(!r||!text(r.id)||!(r.nodeCount===null||count(r.nodeCount))||!(r.edgeCount===null||count(r.edgeCount)))throw Error('Specify record ID and nonnegative safe integer node and edge counts. Use null for unknown.');
      nodeCount=r.nodeCount;edgeCount=r.edgeCount;
      if(nodeCount!==null&&nodeCount>o.maxNodes)throw Error('Node count exceeds the shared maxNodes. Do not reset the reference per instance or truncate.');
      if(edgeCount!==null&&BigInt(edgeCount)>possible(nodeCount??o.maxNodes))throw Error('A simple undirected graph cannot exceed N×(N−1)/2 edges. Exclude self-loops and multiple edges.');
      if(nodeCount===null){upperState='unknown';lowerState='unknown';status='unknown';}
      else{
        possibleEdges=possible(nodeCount).toString();upperAngle=nodeCount<=1?0:nodeCount===o.maxNodes?180:180*Math.log(nodeCount)/Math.log(o.maxNodes);
        if(edgeCount===null){lowerState='unknown';status='unknown';}
        else if(nodeCount===0){status='empty';lowerRatio=0;}
        else if(nodeCount===1){lowerState='undefined';}
        else if(nodeCount===2){
          if(o.boundaryPolicy==='mark-undefined')lowerState='undefined';
          else lowerRatio=edgeCount===1?1:0;
        }else if(edgeCount===0){
          if(o.boundaryPolicy==='mark-undefined')lowerState='undefined';else lowerRatio=0;
        }else{
          lowerRatio=BigInt(edgeCount)===possible(nodeCount)?1:Math.log(edgeCount)/(Math.log(nodeCount)+Math.log(nodeCount-1)-Math.log(2));
        }
      }
    }
  }
  const [cx,cy]=d.center,lowerRadius=lowerRatio===null?null:d.radius*lowerRatio;
  const upperPath=upperAngle===null?'':sector(cx,cy,d.radius,d.upperDirection,upperAngle),lowerPath=lowerRadius===null?'':sector(cx,cy,lowerRadius,d.lowerDirection,180);
  const markers:{channel:'upper'|'lower'|'whole';text:string;x:number;y:number}[]=[];
  if(status==='empty')markers.push({channel:'whole',text:'∅',x:cx,y:cy});
  else{
    if(upperState==='unknown'||upperAngle===0)markers.push({channel:'upper',text:upperState==='unknown'?'?':'0',...polar(cx,cy,d.radius*.45,d.upperDirection%360)});
    if(lowerState!=='observed'||lowerRatio===0)markers.push({channel:'lower',text:lowerState==='unknown'?'?':lowerState==='undefined'?'—':'0',...polar(cx,cy,d.radius*.45,d.lowerDirection%360)});
  }
  const pad=d.strokeWidth/2+3*d.softness+1,extent=Math.max(d.radius,lowerRadius??0),left=Math.min(0,cx-extent-pad,...markers.map(p=>p.x-d.stateRadius-pad)),top=Math.min(0,cy-extent-pad,...markers.map(p=>p.y-d.stateRadius-pad)),right=Math.max(d.frame[0],cx+extent+pad,...markers.map(p=>p.x+d.stateRadius+pad)),bottom=Math.max(d.frame[1],cy+extent+pad,...markers.map(p=>p.y+d.stateRadius+pad)),viewBox:[number,number,number,number]=[left,top,right-left,bottom-top];
  if(!viewBox.every(finite)||upperAngle!==null&&!finite(upperAngle)||lowerRatio!==null&&(!finite(lowerRatio)||lowerRatio<0||lowerRatio>1))throw Error('Statistic or display scale produces invalid geometry.');
  return {status,upperState,lowerState,upperAngle,lowerRatio,lowerRadius,nodeCount,edgeCount,possibleEdges,upperPath,lowerPath,markers,viewBox};
}
export function doiMetaFromRecord(base:DoiMetaData,record:DoiMetaRecord|null,options:DoiMetaOptions):DoiMetaData {const d={...structuredClone(base),inputKind:'record' as const,record:structuredClone(record),options:structuredClone(options)};doiMetaGeometry(d);return d;}
