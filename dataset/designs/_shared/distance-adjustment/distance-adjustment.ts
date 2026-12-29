export interface AdjustmentData {
  variant:'continuous'|'cartographic'|'chevron';
  error:number;
  frame:readonly[number,number];
  center:readonly[number,number];
  angle:number;
  maxLength:number;
  halfWidth:number;
  step:number;
  gap:number;
  strokeWidth:number;
  ink:string;
  selected:boolean;
  showCenter?:boolean;
  shaft?:boolean;
  baseline?:{start:readonly[number,number];end:readonly[number,number];radius:number;strokeWidth:number;ink:string};
  reference?:readonly[number,number,number,number];
  atlasSize?:readonly[number,number];
}
export function adjustmentGeometry(d:AdjustmentData){
  if(![d.error,d.angle,d.maxLength,d.halfWidth,d.step,d.gap,d.strokeWidth,...d.frame,...d.center].every(Number.isFinite)||d.maxLength<=0||d.halfWidth<=0||d.step<=0||d.gap<0)throw new Error('Enter valid errors and a positive display scale.');
  const magnitude=Math.min(1,Math.abs(d.error)),count=magnitude===0?0:magnitude<1/3?1:magnitude<2/3?2:3;
  const sign=d.error<0?-1:1,length=magnitude*d.maxLength;
  const lines:string[]=[],polygons:string[]=[];
  const line=(p:readonly(readonly[number,number])[])=>p.map(v=>v.join(',')).join(' ');
  const sides=d.selected?[-1]:[-1,1];
  if(count&&d.variant==='continuous'){
    const width=length*.15;
    for(const side of sides){
      const inner=side*d.gap/2,outer=side*(d.gap/2+length);
      polygons.push(line(sign>0?[[-width,inner],[width,inner],[0,outer]]:[[-width,outer],[width,outer],[0,inner]]));
    }
  }else if(count&&d.variant==='chevron'){
    if(d.shaft){const extent=d.gap/2+(count-1)*d.step+d.step*.9;lines.push(line([[0,-extent],[0,extent]]));}
    for(const side of sides)for(let i=0;i<count;i++){
      const height=d.step*.9,y=side*(d.gap/2+i*d.step+(sign<0?height:0)),direction=side*sign;
      lines.push(line([[-d.halfWidth,y],[0,y+direction*height],[d.halfWidth,y]]));
    }
  }else if(count&&sign>0){
    for(let i=0;i<count;i++){
      const y=(i-(count-1)/2)*d.step,width=d.halfWidth*(count===3&&i!==1?.7:1),height=width*.95;
      lines.push(line([[-width,y+height],[0,y],[width,y+height]]));
      const hatches=Math.max(3,Math.round(width/3.5));
      for(let j=1;j<=hatches;j++)lines.push(line([[-width+j*width/(hatches+1),y+height],[0,y+height*j/(hatches+1)]]));
    }
  }else if(count){
    for(const side of[-1,1]){
      const points:[number,number][]=[];
      for(let i=0;i<count;i++){
        const y=(i-count/2)*d.step;
        if(i===0)points.push([side*d.halfWidth,y]);
        points.push([side*d.halfWidth*.5,y+d.step*.2],[side*d.halfWidth*.5,y+d.step*.8],[side*d.halfWidth,y+d.step]);
      }
      lines.push(line(points));
    }
  }
  return{count,length,lines,polygons,showCenter:count>0&&d.variant==='chevron'&&!d.selected&&d.showCenter!==false};
}
