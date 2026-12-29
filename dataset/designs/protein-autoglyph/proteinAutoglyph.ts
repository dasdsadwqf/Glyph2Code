export const proteinFoods=['Red meat','White meat','Egg','Milk','Fish','Fruit and vegetables','Starch','Nuts','Grains'];
export interface ProteinAutoglyphData {
  frame:[number,number];
  origin:[number,number];
  unit:[number,number];
  strokeWidth:number;
  /** Display levels 0–6 from the published seven-step scale, not grams of protein. */
  levels:number[];
}
export function proteinBlocks(data:ProteinAutoglyphData) {
  return proteinFoods.map((label,i)=>{
    const value=data.levels[i],level=Number.isFinite(value)?Math.round(Math.max(0,Math.min(6,value))):0;
    const gray=Math.round(level*15*255/100);
    return {label,x:data.origin[0]+data.unit[0]*(i<6?.5+i%2:i-6),
      y:data.origin[1]+data.unit[1]*(i<6?Math.floor(i/2):3),width:data.unit[0],height:data.unit[1],fill:`rgb(${gray},${gray},${gray})`};
  });
}
