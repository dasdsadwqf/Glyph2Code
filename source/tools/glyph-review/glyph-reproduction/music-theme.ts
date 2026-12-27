export interface MusicThemeData {
 mode:'note'|'node';frame:[number,number];center:[number,number];scale:number;
 theme:number;form:'round'|'diamond'|'pentagon';augmentation:number;duration:number;
 inverted:boolean;decoration:'none'|'echo'|'different-key';color:string;nodeRadius?:number;
 reference?:[number,number,number,number];atlasSize?:[number,number];page?:number;
 sourceEvidence?:Record<string,unknown>;
}
const positive=(v:number,fallback=1)=>Number.isFinite(v)?Math.max(.01,v):fallback;
function polygon(n:number,r:number,phase:number){
 return Array.from({length:n},(_,i)=>{const a=(phase+i*360/n)*Math.PI/180;return `${i?'L':'M'} ${r*Math.cos(a)} ${r*Math.sin(a)}`;}).join(' ')+' Z';
}
export function musicThemeGeometry(data:MusicThemeData, autoExtent=false){
 const note=data.mode==='note',scale=positive(data.scale),factor=positive(data.augmentation);
 const rx=note?14.146*factor:positive(data.nodeRadius??17),ry=note?9.865*factor:rx;
 const head={rx,ry,rotation:note?-21.456:0,path:data.form==='round'?'':polygon(data.form==='diamond'?4:5,rx,-90)};
 // One shared musical-note construction, calibrated against all nine native notes.
 const stemX=11.784,top=-63.139,stem=note?`M ${stemX} ${top-2} V 0`:'';
 const length=27.453*positive(data.duration),flags=note?Array.from({length:Math.max(1,Math.min(12,Math.round(data.theme)||1))},(_,i)=>
  `M ${stemX-2} ${top+i*10} Q ${stemX+length*.444748} ${top-1.5+i*10} ${stemX+length} ${top+8.161+i*10}`):[];
 const decoration=note&&data.decoration==='echo'?['M -32 -14 Q -34 -35 -12 -32','M -26 -5 Q -27 -25 -3 -21']:
  note&&data.decoration==='different-key'?[Array.from({length:24},(_,i)=>{const a=(i*15-80)*Math.PI/180,r=i%2?5.4:14;return `${i?'L':'M'} ${-17+r*Math.cos(a)} ${-31+r*Math.sin(a)}`;}).join(' ')+' Z']:[];
 const transform=`translate(${data.center.join(' ')}) scale(${scale})${data.inverted?' rotate(180)':''}`;
 const headHeight=autoExtent?Math.max(rx,ry):ry;
 const x=[-rx,rx],y=[-headHeight,headHeight];if(note){x.push(stemX-5,stemX+length+4);y.push(top-7,Math.max(top+flags.length*10+12,headHeight));if(decoration.length){x.push(-38);y.push(-48);}}
 const sign=data.inverted?-1:1;const xs=x.map(v=>data.center[0]+sign*scale*v),ys=y.map(v=>data.center[1]+sign*scale*v);
 const l=Math.min(0,Math.floor(Math.min(...xs)-2)),t=Math.min(0,Math.floor(Math.min(...ys)-2));
 const r=Math.max(data.frame[0],Math.ceil(Math.max(...xs)+2)),b=Math.max(data.frame[1],Math.ceil(Math.max(...ys)+2));
 return {head,stem,flags,decoration,transform,viewport:[l,t,r-l,b-t]};
}
