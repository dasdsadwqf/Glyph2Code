interface Lobe { angle:number; near:number; far:number; width:number }
export interface OdfDiagramData {
  stage:1|2|3|4;
  view:[number,number,number,number];
  axesRadius:number;
  points:[number,number][];
  residuals:{angle:number;near:number;far:number}[];
  models:{color:string; lobes:Lobe[]}[];
}

export const odfStages = ['Discrete direction sampling','Continuous model','Residual','Ensemble of bootstrap models'];

export function odfLobe(lobe:Lobe) {
  const {near,far,width}=lobe;
  const a=near+(far-near)*.25;
  const b=near+(far-near)*.95;
  const spread=width*.63;
  return `M0 ${-near} C${spread} ${-a} ${spread} ${-b} 0 ${-far} C${-spread} ${-b} ${-spread} ${-a} 0 ${-near}Z`;
}
