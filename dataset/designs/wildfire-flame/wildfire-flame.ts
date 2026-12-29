type Point=readonly [number,number];
type Box=readonly [number,number,number,number];
type Color={outer:string;inner:string};
type ContextLabel={text:string;at:Point;size:number;color:string};
export type WildfireCountRecord={startYear:number;endYear:number;averageAnnualCount:number|null;approximate:boolean};
type SourceFlame={outerBounds:Box;innerBounds:Box;outerColor:string;outerBottomColor?:string;
  innerColor:string;tip:Point;leftTip:Point;rightTip:Point;innerTip:Point};
export type WildfireFlameInput=
 | {inputKind:'display-proxy';record:WildfireCountRecord;display:{frame:Point;flame:SourceFlame;context?:readonly ContextLabel[];background:string}}
 | {inputKind:'record';record:WildfireCountRecord;options:{frame:Point;anchor:Point;referenceCount:number;
    maxHeight:number;aspectRatio:number;scale:'linear-area'|'linear-height';color:Color;showLabels?:boolean}};

const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=1e9;
const positive=(v:unknown):v is number=>finite(v)&&v>0;
const point=(x:Point)=>Array.isArray(x)&&x.length===2&&x.every(finite);
const fraction=(x:unknown)=>finite(x)&&x>=0&&x<=1;
const local=(p:Point)=>point(p)&&p.every(fraction);
const box=(b:Box)=>Array.isArray(b)&&b.length===4&&b.every(finite)&&b[2]>b[0]&&b[3]>b[1];
const color=(c:unknown):c is string=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c);
const check=(ok:unknown,message:string)=>{if(!ok)throw Error(message);};
const year=(n:unknown)=>finite(n)&&Number.isInteger(n)&&n>=-10000&&n<=10000;
const label=(l:ContextLabel)=>l&&typeof l.text==='string'&&l.text.length>0&&l.text.length<=40&&point(l.at)&&positive(l.size)&&color(l.color);

function drawFlame([x,y,r,b]:Box,tip:Point,left:Point,right:Point,inner:boolean){
 const coord=([a,c]:Point)=>`${x+(r-x)*a} ${y+(b-y)*c}`;
 const p=(a:number,c:number)=>coord([a,c]);
 if(inner){
   return `M ${p(.54,1)} C ${p(.29,1)} ${p(.1,.89)} ${p(.05,.69)}
   Q ${p(0,.55)} ${coord(left)} Q ${p(.12,.6)} ${p(.3,.65)}
   C ${p(.27,.47)} ${p(.37,.16)} ${coord(tip)}
   Q ${p(.53,.47)} ${p(.64,.56)} Q ${p(.82,.53)} ${coord(right)}
   C ${p(.97,.56)} ${p(.98,.95)} ${p(.54,1)} Z`;
 }
 return `M ${p(.51,1)} C ${p(.22,1)} ${p(.07,.88)} ${p(.02,.73)}
 C ${p(-.03,.57)} ${p(.04,.43)} ${coord(left)}
 Q ${p(.19,.46)} ${p(.22,.56)} C ${p(.30,.43)} ${p(.44,.31)} ${p(.40,.22)}
 Q ${p(.39,.10)} ${coord(tip)} C ${p(.50,.09)} ${p(.63,.22)} ${p(.70,.37)}
 Q ${p(.81,.28)} ${coord(right)} C ${p(.89,.23)} ${p(.97,.42)} ${p(.99,.60)}
 C ${p(1.02,.83)} ${p(.82,1)} ${p(.51,1)} Z`;
}

function visual(f:SourceFlame|null){
 if(!f)return null;
 return {outer:drawFlame(f.outerBounds,f.tip,f.leftTip,f.rightTip,false),outerColor:f.outerColor,outerBottomColor:f.outerBottomColor,
   inner:drawFlame(f.innerBounds,f.innerTip,[.04,.51],[.98,.20],true),innerColor:f.innerColor};
}

export function wildfireFlameGeometry(d:WildfireFlameInput){
 check(d&&(d.inputKind==='record'||d.inputKind==='display-proxy'),'Choose a published record or new data.');
 const {record:r}=d;
 check(r&&year(r.startYear)&&year(r.endYear)&&r.endYear>=r.startYear&&
   (r.averageAnnualCount===null||finite(r.averageAnnualCount)&&r.averageAnnualCount>=0)&&typeof r.approximate==='boolean',
 'Invalid period or annual mean count.');
 const value=r.averageAnnualCount,state=value===null?'unknown':value===0?'zero':'ready';
 const frame=d.inputKind==='record'?d.options?.frame:d.display?.frame;
 check(point(frame)&&frame.every(v=>positive(v)&&v<=2048),'Invalid mark frame.');
 const base={frame,inputKind:d.inputKind,state,labelPeriod:`${r.startYear}–${r.endYear}`,
    labelCount:value===null?'—':(r.approximate?'≈':'')+value,averageAnnualCount:value,approximate:r.approximate};
 if(d.inputKind==='display-proxy'){
   const {flame:f,context=[],background}=d.display;
   check(f&&box(f.outerBounds)&&box(f.innerBounds)&&[f.tip,f.leftTip,f.rightTip,f.innerTip].every(local)&&
    color(f.outerColor)&&(f.outerBottomColor===undefined||color(f.outerBottomColor))&&color(f.innerColor)&&color(background)&&
    Array.isArray(context)&&context.length<=5&&context.every(label)&&value!==null,
   'Invalid source geometry or published value.');
   return {...base,width:f.outerBounds[2]-f.outerBounds[0],height:f.outerBounds[3]-f.outerBounds[1],flame:visual(f),
     background,context,labelsAt:null as Point|null};
 }
 const o=d.options;
 check(point(o.anchor)&&positive(o.referenceCount)&&positive(o.maxHeight)&&o.maxHeight<=2048&&
   positive(o.aspectRatio)&&o.aspectRatio<=1.5&&['linear-area','linear-height'].includes(o.scale)&&
   o.color&&color(o.color.outer)&&color(o.color.inner)&&(value===null||value<=o.referenceCount),'Invalid size or color scale.');
 const t=(value??0)/o.referenceCount, height=o.maxHeight*(o.scale==='linear-area'?Math.sqrt(t):t),width=height*o.aspectRatio;
 const [cx,b]=o.anchor,x=cx-width/2,y=b-height;
 const f:SourceFlame={outerBounds:[x,y,cx+width/2,b],innerBounds:[x+.28*width,y+.57*height,x+.75*width,b],
   tip:[.31,.01],leftTip:[.23,.31],rightTip:[.74,.17],innerTip:[.45,.0],outerColor:o.color.outer,innerColor:o.color.inner};
 return {...base,width,height,flame:visual(height>0?f:null),background:'#ffffff',context:[] as ContextLabel[],
   labelsAt:o.showLabels?[cx,b+11] as Point:null};
}
