export interface GoCompassData {
 frame:readonly[number,number];origin:readonly[number,number];body:readonly[number,number];orientation:'horizontal'|'vertical';postWidth:number;borderWidth:number;
 sizeValue:number;sizeDomain:readonly[number,number];backgroundRange:readonly[string,string];presentFraction:number;mode:'positive'|'median'|'none';signal:number|null;signalMax:number;hasGeneInfo:boolean;negativeColor:string;positiveColor:string;
 layout?:{barInset?:number;barTop:number;barHeight:number;flagTop:number;flagHeight:number;flagWidth:number;flagInset:number;postTop:number;postHeight:number};
 reference?:readonly[number,number,number,number];atlasSize?:readonly[number,number];
}
const finite=(x:unknown):x is number=>typeof x==='number'&&Number.isFinite(x);
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function mix(a:string,b:string,t:number){const A=a.slice(1).match(/../g)!.map(v=>parseInt(v,16)),B=b.slice(1).match(/../g)!.map(v=>parseInt(v,16));return'#'+A.map((v,i)=>Math.round(v+(B[i]!-v)*clamp(t)).toString(16).padStart(2,'0')).join('');}
export function goCompassFromCounts(d:{setSize:number;present:number;up?:number;down?:number;median?:number}){
 if(![d.setSize,d.present].every(v=>finite(v)&&Number.isInteger(v)&&v>=0)||d.present>d.setSize)throw Error('Gene counts must be nonnegative integers. Present genes cannot exceed set size.');
 const base={sizeValue:d.setSize,presentFraction:d.setSize?d.present/d.setSize:0};
 if('median'in d){if(d.present===0||!finite(d.median))throw Error('Median must be finite.');return{...base,mode:'median' as const,signal:d.median};}
 if('up'in d||'down'in d){if(![d.up,d.down].every(v=>finite(v)&&Number.isInteger(v)&&v>=0)||d.up!+d.down!>d.present)throw Error('Upregulated and downregulated counts cannot exceed genes present.');const total=d.up!+d.down!;return{...base,mode:'positive' as const,signal:total?d.up!/total:.5};}
 return{...base,mode:'none' as const,signal:null};
}
export function goCompassGeometry(d:GoCompassData){
 if(![...d.frame,...d.origin,...d.body,d.postWidth,d.borderWidth,d.sizeValue,...d.sizeDomain,d.presentFraction,d.signalMax].every(finite)||d.frame.some(v=>v<=0)||d.body.some(v=>v<=0)||d.postWidth<0||d.borderWidth<0||d.sizeValue<0||d.sizeDomain[1]<=d.sizeDomain[0]||d.presentFraction<0||d.presentFraction>1||d.signalMax<=0||!['horizontal','vertical'].includes(d.orientation)||!['positive','median','none'].includes(d.mode)||typeof d.hasGeneInfo!=='boolean'||[...d.backgroundRange,d.negativeColor,d.positiveColor].some(c=>!/^#[0-9a-f]{6}$/i.test(c)))throw Error('Invalid gene glyph ratio, numeric range or layout. Empty values are not zeros.');
 if(d.mode!=='none'&&(!finite(d.signal)||(d.mode==='positive'&&(d.signal<0||d.signal>1))))throw Error('Positive fraction must be in 0–1 and median finite.');
 const [w,h]=d.body,inset=h*(d.layout?.barInset??0),sig=inset+(w-inset)*d.presentFraction,showBar=d.hasGeneInfo,showFlag=showBar&&d.mode!=='none',t=d.mode==='positive'?d.signal!*2-1:d.mode==='median'?d.signal!/d.signalMax:0;
 const foreground=d.mode==='none'?'#000000':t<0?mix('#ffffff',d.negativeColor,-t):mix('#ffffff',d.positiveColor,t),background=mix(d.backgroundRange[0],d.backgroundRange[1],(d.sizeValue-d.sizeDomain[0])/(d.sizeDomain[1]-d.sizeDomain[0]));
 const layout=d.layout??{barTop:.25,barHeight:.5,flagTop:-.5,flagHeight:.5,flagWidth:1,flagInset:0,postTop:-.25,postHeight:1};
 if(!Object.values(layout).every(finite)||layout.barHeight<0||layout.flagHeight<=0||layout.flagWidth<=0||layout.postHeight<0||layout.flagInset<0)throw Error('Invalid flag or bar size ratio.');
 if(inset<0||inset>=w)throw Error('Bar padding must be less than body width.');
 const bar={x:inset,y:h*layout.barTop,width:sig-inset,height:h*layout.barHeight},post={x:Math.max(0,sig-d.postWidth),y:h*layout.postTop,width:Math.min(d.postWidth,sig),height:h*layout.postHeight};
 const end=sig-d.postWidth*layout.flagInset,flag=showFlag?`${end},${h*(layout.flagTop+layout.flagHeight)} ${end},${h*layout.flagTop} ${end-h*layout.flagWidth},${h*(layout.flagTop+layout.flagHeight/2)}`:'',transform=`translate(${d.origin.join(' ')})${d.orientation==='vertical'?' rotate(-90)':''}`;
 const minX=Math.min(0,showFlag?end-h*layout.flagWidth:0),minY=Math.min(0,showFlag?h*layout.flagTop:0,showFlag?post.y:0),maxX=Math.max(w,sig),maxY=Math.max(h,showFlag?post.y+post.height:0,showBar?bar.y+bar.height:0);
 const corners:[[number,number],[number,number],[number,number],[number,number]]=[[minX,minY],[maxX,minY],[maxX,maxY],[minX,maxY]];const points=corners.map(([x,y])=>d.orientation==='horizontal'?[d.origin[0]+x,d.origin[1]+y]:[d.origin[0]+y,d.origin[1]-x]);
 const pad=d.borderWidth/2+1,l=Math.min(0,...points.map(p=>p[0]!-pad)),top=Math.min(0,...points.map(p=>p[1]!-pad)),r=Math.max(d.frame[0],...points.map(p=>p[0]!+pad)),bottom=Math.max(d.frame[1],...points.map(p=>p[1]!+pad));
 return{bar,post,flag,foreground,background,transform,showBar,viewBox:[l,top,r-l,bottom-top].join(' ')};
}
