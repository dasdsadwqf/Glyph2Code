export interface RugbyData {
  event:string; team:'home'|'away'; gainColor:string;
  radius:number; tortuosity:number; phase:string;
  direction:number; lateral:number; start:number; duration:number;
}

const format = (n:number) => Math.round(n*10000)/10000;
export function boundaryPath(radius:number,tortuosity:number) {
  const points = Array.from({length:224},(_,i) => {
    const angle = i*Math.PI/112;
    const wave = Math.cos(angle*16+.6);
    const length = radius + tortuosity*(wave+.14*Math.cos(angle*32+1.2));
    return `${format(length*Math.cos(angle))} ${format(length*Math.sin(angle))}`;
  });
  return `M${points.join('L')}Z`;
}

export function directionBadge(radius:number,width:number) {
  const inner = radius*.74;
  return `M${-width/2} ${-inner}H${width/2}L${width*.38} ${-radius-21}L0 ${-radius-36}L${-width*.38} ${-radius-21}Z`;
}

export function timeHandle(radius:number,duration:number) {
  return {x:-10,y:-radius-duration,width:20,height:duration};
}
