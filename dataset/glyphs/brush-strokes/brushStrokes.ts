import { textureLines, type TextureData } from '../_shared/texture-table.ts';

export interface BrushStrokesData {
  frame:[number,number];
  /** Width, length, clockwise orientation, hue, intensity; normalized legend levels. */
  values:[number,number,number,number,number];
  /** A reproducible generated layout, not a recovered original experiment seed. */
  seed:number;
  count:number;
  scale:number;
}

const unit=(v:number)=>Number.isFinite(v)?Math.min(1,Math.max(0,v)):.5;
export function brushParameters(values:BrushStrokesData['values']) {
  const [width,length,orientation,hue,intensity]=values.map(unit);
  // Palette anchors estimated from Figure 2; the paper does not publish its RGB transfer function.
  const anchors=[[156,141,173],[182,155,109],[196,159,47]];
  const index=hue<.5?0:1, t=hue<.5?hue*2:(hue-.5)*2;
  const color=anchors[index].map((v,i)=>{
    const channel=v+(anchors[index+1][i]-v)*t;
    return Math.round(Math.min(255,intensity<=.5?channel*(.58+.84*intensity):channel+(intensity-.5)*98));
  });
  return {width:6+6*width,length:25+24*length,angle:135*orientation,color};
}

export function brushStrokes(data:BrushStrokesData) {
  const parameters=brushParameters(data.values);
  let seed=data.seed|0;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;};
  const families:Extract<TextureData,{mode:'lines'}>['families']=[];
  const count=Number.isFinite(data.count)?Math.max(0,Math.round(data.count)):0;
  const columns=Math.max(1,Math.round(Math.sqrt(count))),rows=Math.ceil(count/columns);
  for (let i=0;i<count;i++) {
    // The same draws are consumed for every channel setting, preserving the comparison layout.
    // Stratified random positions avoid collapsing the entire texture into an overpainted center.
    const cx=data.frame[0]*(.08+.84*((i%columns)+.15+random()*.7)/columns);
    const cy=data.frame[1]*(.08+.84*(Math.floor(i/columns)+.15+random()*.7)/rows);
    const angle=parameters.angle+(random()-.5)*8;
    const width=parameters.width*data.scale*(.65+random()*.35);
    const length=parameters.length*data.scale*(.78+random()*.40);
    const a=angle*Math.PI/180;
    const along=cx*Math.cos(a)+cy*Math.sin(a), normal=-cx*Math.sin(a)+cy*Math.cos(a);
    const spacing=width/7;
    const family:typeof families[number]={angle,spacing,phase:normal-width/2+spacing/2,
      width:spacing*.9,color:`rgb(${parameters.color.join(',')})`,lines:[]};
    for (let j=0;j<7;j++) {
      const inset=(.02+random()*.05+Math.abs(j-3)*.02)*length;
      const offset=(random()-.5)*length*.1;
      family.lines.push({drift:0,segments:[[along-length/2+inset+offset,along+length/2-inset+offset,0,1]],
        wobble:Array.from({length:5},()=> (random()-.5)*spacing*.65),opacity:.55+random()*.43});
    }
    families.push(family);
  }
  return textureLines({mode:'lines',frame:data.frame,background:'#000',families},1);
}
