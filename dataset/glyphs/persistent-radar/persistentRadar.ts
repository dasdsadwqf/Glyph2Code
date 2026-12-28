import { jointPoint } from '../_shared/mcdaRotation.ts';

export type ClusterQuality='high'|'middle'|'low';
export interface PersistentRadarData {
  dataset:'olive'|'ocean'; color:string; quality:ClusterQuality;
  band:{minimum:number[];maximum:number[]}|null;
  central:number[][];
}

const limit=(n:number)=>Math.max(0,Math.min(1,Number(n)||0));

export function clusterPoints(values:readonly number[],radius:number) {
  return values.map((value,i)=>jointPoint(90+i*360/values.length,radius*limit(value),[0,0]));
}

export function clusterBand(a:readonly number[],b:readonly number[]) {
  const inside=a.map((v,i)=>Math.min(v,b[i]));
  const outside=b.map((v,i)=>Math.max(v,a[i]));
  const path=(values:number[])=>`M${clusterPoints(values,40).map(point=>point.join(',')).join('L')}Z`;
  return `${path(outside)} ${path(inside)}`;
}
