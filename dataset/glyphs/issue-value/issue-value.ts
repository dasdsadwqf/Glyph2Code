export type IssueValue = {
  frame: [number, number];
  center: [number, number];
  radius: number;
  state: 'candidate' | 'noncandidate' | 'weight';
  weight: number;
  criterion: string;
  value: string;
  track: { x: number; top: number; width: number; height: number; center: number };
};

const criterionColors: Record<string,string> = {
  oem: '#b3e2cd', nandCell: '#fdcdac', formFactor: '#cbd5e8',
  density: '#f4cae4', nandDesign: '#e6f5c9', capacity: '#fff2ae', example: '#fdcdac',
};

export function issueValueEncoding(data: IssueValue) {
  const state = data.state;
  if (state !== 'weight') {
    return { fill: state === 'candidate' ? '#87ceeb' : '#da70d6', symbol: '', slider: null };
  }
  const { x, top, width, height, center } = data.track;
  const weight = Number.isFinite(data.weight) ? Math.max(-1, Math.min(1,data.weight)) : 0;
  const extent = weight >= 0 ? center-top : top+height-center;
  const handle = center-weight*extent;
  return { fill: '#fff', symbol: 'W', slider: {
    x, top, width, height, center, handle,
    offset: Math.min(center,handle), length: Math.abs(center-handle),
    color: criterionColors[data.criterion] ?? criterionColors.example,
  } };
}
