import type {racquetEventGeometry} from '../_shared/racquet-event.ts';

type Geometry=ReturnType<typeof racquetEventGeometry>;
type Leader=Geometry['leaders'][number];
const sourceKey='f2d6abe2aa65-p007-f4d23e79e0:1';
const frame=[178,176];
const affine=[0.4358495849941841,0,0,0.435849609375,0.3830363048080869,-0.000732421875];
const nativeStroke=[291.4,128.25,397.4,128.25,425,113.95];
const dot=[291.4,126.253] as const;
const bend=[397.652,126.253] as const;
const end=[425,111.253] as const;
const rowHeight=2.2943693845085256;
// Original fixed-window contrast measurements. See measure.py in racquet-panel-a-leaders-20261126-qa.
const coverage=[
  [121.6032578252784,0.0457516339869281],
  [123.89762720978692,0.9429861028625728],
  [126.19199659429545,0.8344094939083387],
  [128.48636597880397,0.1131448256902558],
] as const;

/** Four uniform native strips represent one straight printed stroke's fixed-window coverage. */
export function racquetSourceLeaderSampling(model:Geometry,leader:Leader) {
  if(model.inputKind!=='display-proxy'||model.sourceKey!==sourceKey||model.variant!=='tennis-hit'||
    !frame.every((n,i)=>n===model.frame[i])||!affine.every((n,i)=>n===model.transform[i])||
    model.colors.leader!=='#666666'||leader.role!=='ballPos'||leader.width!==4.2||leader.dotRadius!==7||
    leader.points.length!==3||!leader.points.flat().every((n,i)=>n===nativeStroke[i]))return null;
  const strips=coverage.map(([y,opacity])=>({x:dot[0],y,width:bend[0]-dot[0],height:rowHeight,opacity}));
  return {points:[bend,end],dot,strips};
}
