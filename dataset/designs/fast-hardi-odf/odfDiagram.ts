interface Lobe { angle:number; near:number; far:number; width:number }
export interface OdfDiagramData {
  stage:1|2|3|4;
  view:[number,number,number,number];
  axesRadius:number;
  points:[number,number][];
  residuals:{angle:number;near:number;far:number}[];
  models:{color:string; lobes:Lobe[]}[];
}

export const odfStages = ['离散方向采样','连续模型','残差','自助采样模型集合'];

export function odfLobe(lobe:Lobe) {
  const {near,far,width}=lobe;
  const a=near+(far-near)*.25;
  const b=near+(far-near)*.95;
  const spread=width*.63;
  return `M0 ${-near} C${spread} ${-a} ${spread} ${-b} 0 ${-far} C${-spread} ${-b} ${-spread} ${-a} 0 ${-near}Z`;
}
