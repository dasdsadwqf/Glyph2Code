import {characters,typeUnits} from './splat-reference-type.ts';
type Point = readonly [number, number];
type ScreenEllipse = readonly [number, number, number, number, number, number];
type PrintSample = readonly [number, number, number, number, number];
type DocumentLabel = readonly [string, number, number, number];

export interface SplatReferencePublication {
  // Measured coordinate transform from the original diagram to the fixed print crop.
  sourceToPrint: readonly [number, number, number, number];
  sampling: PrintSample;
  arcWidthScale: number;
  labelTuning: readonly [number, number, number];
  coordinateOriginOffset: Point;
  radius: number;
  center: Point;
  frame: Point;
}

// Coordinates from a shared analytic fit to the three projected circles of the author's reference sphere.
const horizon: ScreenEllipse = [162.247275, 63.374052, -.010834, 0, Math.PI, 1.66];
const meridian: ScreenEllipse = [162.293691, 44.077229, 96.885099, -.014, Math.PI, 1.68];
const side: ScreenEllipse = [142.760013, 162.472846, -51.688459, -1.735, 1.79, 1.1];
const sourceCenter: Point = [183.302917, 589.777771];
const sourceRadius = 162.3054153;
const nativeWidth = 400;
const nativeHeight = 442;
const nativeTop = 380;

export function validateSplatReferencePublication(data: SplatReferencePublication, frame: Point) {
  if (!Array.isArray(data.sourceToPrint) || data.sourceToPrint.length !== 4 ||
      !Array.isArray(data.sampling) || data.sampling.length !== 5 ||
      !Array.isArray(data.center) || data.center.length !== 2 ||
      !Array.isArray(data.frame) || data.frame.length !== 2 ||
      !Array.isArray(data.labelTuning) || data.labelTuning.length !== 3 ||
      !Array.isArray(data.coordinateOriginOffset) || data.coordinateOriginOffset.length !== 2 ||
      ![...data.sourceToPrint,...data.sampling,...data.center,...data.frame,...data.labelTuning,...data.coordinateOriginOffset,
        data.arcWidthScale,data.radius].every(Number.isFinite) ||
      data.sourceToPrint.slice(0,2).some(value=>value <= 0) ||
      data.frame.some((n,i)=>!Number.isInteger(n) || n <= 0 || n > 1024 || n !== frame[i]) ||
      data.radius <= 0 || data.radius > 360 || data.arcWidthScale <= 0 || data.arcWidthScale > 4 ||
      data.sampling[1] <= 0 || data.sampling[3] <= 0 || data.sampling[4] <= 0 || data.sampling[4] > 8 ||
      data.labelTuning[2] <= .25 || data.labelTuning[2] > 3) throw Error('Invalid published reference sphere projection or sampling parameters.');
  return data;
}

function label([text,x,y,size]: DocumentLabel, color='#000') {
  let shift = 0;
  const scale = size/typeUnits;
  return [...text].map(char=>{
    const [outline,width]=characters[char]!;
    const part = `<path d="${outline}" transform="translate(${x+shift*scale} ${y}) scale(${scale} ${-scale})" fill="${color}"/>`;
    shift+=width;
    return part;
  }).join('');
}

function ellipse([a,b,rot]: ScreenEllipse,fill:string) {
  return `<ellipse rx="${a}" ry="${b}" transform="rotate(${rot})" fill="${fill}"/>`;
}

function arc([a,b,angle,start,end,width]: ScreenEllipse,mult:number) {
  const radians=angle*Math.PI/180;
  const point=(t:number)=>{
    const u=a*Math.cos(t),v=b*Math.sin(t);
    return `${u*Math.cos(radians)-v*Math.sin(radians)},${u*Math.sin(radians)+v*Math.cos(radians)}`;
  };
  return `<path d="M${point(start)} A${a},${b} ${angle} ${Number(end-start>Math.PI)} 1 ${point(end)}"
    fill="none" stroke="#996600" stroke-width="${width*mult}"/>`;
}

function line(a:Point,b:Point,color:string,width:number) {
  return `<path d="M${a.join(' ')} L${b.join(' ')}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
}

function coordinateArrow(base: Point,end: Point) {
  const dx=end[0]-base[0],dy=end[1]-base[1];
  const length=Math.hypot(dx,dy);
  const u=dx/length,v=dy/length;
  const at=(back:number,across:number):Point=>[end[0]-u*back-v*across,end[1]-v*back+u*across];
  const points=[end,at(15,5.5),at(13,0),at(15,-5.5)].map(p=>p.join(',')).join(' ');
  return line(base,at(6,0),'#000',3.8)+`<polygon points="${points}" fill="#000"/>`;
}

export function splatReferenceMarkup(data:SplatReferencePublication) {
  const [cx,cy]=data.center;
  const local=(x:number,y:number):Point=>[x-sourceCenter[0],y-sourceCenter[1]];
  const from=(x:number,y:number,x1:number,y1:number,c:string,w:number)=>line(local(x,y),local(x1,y1),c,w);
  const [lx,ly,lt]=data.labelTuning;
  const inner=(t:string,x:number,y:number)=>{
    const [u,v]=local(x+lx,y+ly);
    return label([t,u,v,33.4*lt]);
  };
  const innerLabels=inner('λ1',289.4,600.2)+inner('λ2',159.1,638)+inner('λ3',184.6,486.6);
  const body=`<circle r="${sourceRadius}" fill="#ffdc20"/>`+
    ellipse(horizon,'#ffde31')+ellipse(meridian,'#fede30')+
    [side,horizon,meridian].map(e=>arc(e,data.arcWidthScale)).join('')+
    from(183.15,589.5,342.9,608.6,'#ff9900',1.66)+
    from(183.15,589.5,134.75,650.2,'#b5b600',2.28)+
    from(183.15,589.5,183.15,437.8,'#b5994a',1.75)+innerLabels;
  const triad=([[35,690.4],[97.1,757.7],[.5,794.45]] as const).map(
    end=>coordinateArrow([35,751],end)).join('')+
    label(['x',84.75,776,24.8])+label(['y',42,706,24.8])+label(['z',17.6,791.8,24.8])+
    label(['configuration',11.8,403.5,54.6]);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${nativeWidth}" height="${nativeHeight}"
    viewBox="0 ${nativeTop} ${nativeWidth} ${nativeHeight}">
    <rect x="0" y="${nativeTop}" width="${nativeWidth}" height="${nativeHeight}" fill="#fff"/>
    <defs><clipPath id="sphere"><circle r="${sourceRadius}"/></clipPath></defs>
    <g transform="translate(${cx} ${cy}) scale(${data.radius/sourceRadius})" clip-path="url(#sphere)">${body}</g>
    <g transform="translate(${data.coordinateOriginOffset.join(' ')})">${triad}</g></svg>`;
}

function buildWeights(length:number, offset:number, pixelsPerUnit:number, k:number, shift:number, sigma:number) {
  // Linear interpolation after a sampled separable Gaussian print reconstruction.
  const radius=Math.ceil(4*sigma);
  const gaussian=Array.from({length:2*radius+1},(_,i)=>Math.exp(-.5*((i-radius)/sigma)**2));
  const total=gaussian.reduce((sum,weight)=>sum+weight,0);
  return Array.from({length},(_,n)=>{
    const sample=((n+.5-offset)/pixelsPerUnit-.5)*k+shift;
    const first=Math.floor(sample), amount=sample-first;
    const weights=new Float64Array(gaussian.length+1);
    gaussian.forEach((g,j)=>{
      weights[j]+=g/total*(1-amount);
      weights[j+1]+=g/total*amount;
    });
    return {first:first-radius,weights};
  });
}

function reduce(input:ImageData, target:ImageData, data:SplatReferencePublication) {
  const [sx,sy,dx,dy]=data.sourceToPrint;
  const [tx,kx,ty,ky,sigma]=data.sampling;
  const xs=buildWeights(target.width,dx,sx,kx,tx,sigma);
  const ys=buildWeights(target.height,dy,sy,ky,ty-nativeTop,sigma);
  const horizontal = new Float64Array(xs.length*input.height*3);
  for (let y=0;y<input.height;y++) {
    xs.forEach(({first,weights},x)=>{
      const at=(y*xs.length+x)*3;
      for(let i=0;i<weights.length;i++){
        const u=first+i, p=(y*input.width+u)*4;
        for(let c=0;c<3;c++) horizontal[at+c]+=weights[i]*(u<0||u>=input.width ? 255 : input.data[p+c]);
      }
    });
  }
  ys.forEach(({first,weights},y)=>{
    for(let x=0;x<xs.length;x++){
      const at=(y*xs.length+x)*4;
      for(let c=0;c<3;c++){
        let rgb=0;
        for(let i=0;i<weights.length;i++){
          const v=first+i;
          rgb+=weights[i]*(v<0||v>=input.height ? 255 : horizontal[(v*xs.length+x)*3+c]);
        }
        target.data[at+c]=rgb;
      }
      target.data[at+3]=255;
    }
  });
}

export async function paintSplatReferencePublication(target:HTMLCanvasElement,data:SplatReferencePublication,isActive:()=>boolean) {
  const source=target.ownerDocument.createElement('canvas');
  source.width=nativeWidth;
  source.height=nativeHeight;
  const painter=source.getContext('2d',{alpha:false,willReadFrequently:true});
  const output=target.getContext('2d',{alpha:false});
  if(!painter||!output) throw Error('Published reference sphere canvas unavailable.');
  const url=URL.createObjectURL(new Blob([splatReferenceMarkup(data)],{type:'image/svg+xml'}));
  try {
    const image=target.ownerDocument.createElement('img');
    image.src=url;
    await image.decode();
    if(!isActive()) return false;
    painter.drawImage(image,0,0);
    const pixels=output.createImageData(...data.frame);
    reduce(painter.getImageData(0,0,source.width,source.height),pixels,data);
    output.putImageData(pixels,0,0);
    return true;
  } finally {
    URL.revokeObjectURL(url);
  }
}
