import style from'./edge-attributes-style.json'with{type:'json'};
export interface EdgeAttributesData{
  frame:readonly[number,number];center:readonly[number,number];length:number;strength:number;certainty:number;
  strengthChannel:'none'|'width'|'hue'|'saturation';certaintyChannel:'none'|'lightness'|'fuzziness'|'grain'|'transparency';
  checkerboard:boolean;grainPhase?:number;checkerOrigin?:readonly[number,number];
  reference?:readonly[number,number,number,number];atlasSize?:readonly[number,number];
}
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const lerp=(a:readonly number[],v:number)=>a[0]!+(a[1]!-a[0]!)*v;
export function hslRGB(h:number,s:number,l:number):[number,number,number]{
  const hue=((h%360)+360)%360/60,chroma=(1-Math.abs(2*l-1))*s,x=chroma*(1-Math.abs(hue%2-1));
  const c=hue<1?[chroma,x,0]:hue<2?[x,chroma,0]:hue<3?[0,chroma,x]:hue<4?[0,x,chroma]:hue<5?[x,0,chroma]:[chroma,0,x];
  return c.map(v=>Math.round((v+l-chroma/2)*255))as[number,number,number];
}
export function edgeAttributesGeometry(d:EdgeAttributesData){
  if(![...d.frame,...d.center,d.length,d.strength,d.certainty,d.grainPhase??0,...(d.checkerOrigin??[0,0])].every(Number.isFinite)||d.length<=0||d.frame.some(v=>v<=0))throw new Error('Enter valid edge strength, certainty and positive length.');
  if(!['none','width','hue','saturation'].includes(d.strengthChannel)||!['none','lightness','fuzziness','grain','transparency'].includes(d.certaintyChannel))throw new Error('Choose valid visual channels for strength and certainty.');
  const strength=clamp(d.strength),certainty=clamp(d.certainty);
  const width=d.strengthChannel==='width'?lerp(style.widthRange,strength):style.baseWidth;
  const hue=d.strengthChannel==='hue'?lerp(style.hueRange,strength):style.displayBaseHSL[0]!;
  const saturation=d.strengthChannel==='saturation'?lerp(style.saturationRange,strength):style.displayBaseHSL[1]!;
  const lightness=d.certaintyChannel==='lightness'?lerp(style.lightnessRange,certainty):style.displayBaseHSL[2]!;
  const blur=d.certaintyChannel==='fuzziness'?style.blurMax*(1-certainty):0;
  const opacity=d.certaintyChannel==='transparency'?style.alphaMin+(1-style.alphaMin)*certainty:1;
  const period=d.certaintyChannel==='grain'?lerp(style.grainPeriodRange,certainty):0;
  const x=d.center[0]-d.length/2,y=d.center[1]-width/2;
  const segments:{x:number;width:number}[]=[];
  if(d.certaintyChannel==='grain'&&certainty<1){
    const phase=((d.grainPhase??0)%1+1)%1;
    for(let pos=x-phase*period;pos<x+d.length;pos+=period){const left=Math.max(x,pos),right=Math.min(x+d.length,pos+period*style.grainDuty);if(right>left)segments.push({x:left,width:right-left});}
  }else segments.push({x,width:d.length});
  const checkers:{x:number;y:number;width:number;height:number;color:string}[]=[];
  if(d.checkerboard&&d.certaintyChannel==='transparency'){
    const cell=style.checkerSize,[ox,oy]=d.checkerOrigin??[0,0];
    for(let i=Math.floor((x-ox)/cell);ox+i*cell<x+d.length;i++)for(let j=Math.floor((y-oy)/cell);oy+j*cell<y+width;j++){
      const left=Math.max(x,ox+i*cell),top=Math.max(y,oy+j*cell),right=Math.min(x+d.length,ox+(i+1)*cell),bottom=Math.min(y+width,oy+(j+1)*cell);
      if(right>left&&bottom>top)checkers.push({x:left,y:top,width:right-left,height:bottom-top,color:(i+j)%2!==0?style.checkerDark:'#ffffff'});
    }
  }
  const pad=blur*4,left=Math.min(0,x-pad),top=Math.min(0,y-pad),right=Math.max(d.frame[0],x+d.length+pad),bottom=Math.max(d.frame[1],y+width+pad);
  return{strength,certainty,width,hue,saturation,lightness,blur,opacity,period,x,y,color:'rgb('+hslRGB(hue,saturation,lightness).join(',')+')',segments,checkers,viewBox:[left,top,right-left,bottom-top].join(' '),filterBox:[x-pad,y-pad,d.length+pad*2,width+pad*2]as const};
}
