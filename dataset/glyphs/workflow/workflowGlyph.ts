import { annularPath } from '../_shared/smartadp.ts';
export interface WorkflowPlanData {
  frame: [number,number]; center: [number,number]; steps: number; parallel: number[];
  radiusScale: number; thickness: number; parallelPitch: number; start: number; gap: number; color: string;
}
export interface WorkflowLoadData {
  frame: [number,number]; start: number; centerY: number; pitch: number; width: number;
  heightScale: number; calls: number[]; selected: boolean; strokeWidth: number;
}
const positive = (n: number) => Number.isFinite(n) ? Math.max(0,n) : 0;
export function workflowPlanGeometry(data: WorkflowPlanData) {
  const steps = Math.max(1,Math.round(positive(data.steps))), slot = 360 / steps;
  const radius = data.radiusScale * Math.sqrt(steps), arcs = [];
  for (let step = 0; step < steps; step++) {
    const count = Math.max(1,Math.round(positive(data.parallel[step] ?? 1)));
    const gap = steps === 1 ? 0 : Math.min(positive(data.gap),slot);
    const start = data.start + step * slot + gap / 2, end = data.start + (step + 1) * slot - gap / 2;
    for (let lane = 0; lane < count; lane++) {
      const outer = radius + data.parallelPitch * lane, inner = Math.max(0,outer - data.thickness);
      const path = end-start >= 359.999 ?
        annularPath(...data.center,outer,inner,start,start+180)+' '+annularPath(...data.center,outer,inner,start+180,end) :
        annularPath(...data.center,outer,inner,start,end);
      arcs.push({ step,lane,path });
    }
  }
  return { radius,arcs };
}
export function workflowLoadGeometry(data: WorkflowLoadData) {
  return {
    fill: data.selected ? '#add8e6' : '#ffffff', stroke: data.selected ? '#ffffff' : '#999999',
    strokeWidth: data.strokeWidth / (data.selected ? 3 : 1),
    bars: data.calls.map((calls,index) => {
      const height = data.heightScale * positive(calls);
      return { x: data.start + index * data.pitch, y: data.centerY-height/2, width: data.width, height };
    }),
  };
}
