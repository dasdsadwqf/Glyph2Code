export const discussionPalette = {
  professor: '#a55c8e',
  postdoc: '#2aa4d3',
  phd: '#ffac47',
  grad: '#3db9a8',
  undergrad: '#ee534e',
  unknown: '#dfff0d',
  other: '#c0c0c0',
};

export type DiscussionRole = keyof typeof discussionPalette;
export interface DiscussionSegment { role: DiscussionRole; duration: number }
export interface DiscussionTopic { slot: number; segments: DiscussionSegment[] }

export interface DiscussionFlowsData {
  panel: 'week'|'filtered';
  reference: [number,number,number,number];
  atlasSize: [number,number];
  anchor: [number,number];
  barWidth: number;
  pitch: number;
  background: string;
  durationUnit: number;
  topics: DiscussionTopic[];
}

const duration = (value: number) => Number.isFinite(value) ? Math.max(0,value) : 0;

export function agendaBars(topics: DiscussionTopic[], durationUnit: number, pitch: number) {
  return topics.map(topic => {
    const heights = topic.segments.map(segment => duration(segment.duration)*durationUnit);
    let y = -heights.reduce((a,b) => a+b,0)/2;
    const segments = topic.segments.map((segment,i) => {
      const mark = { y, height: heights[i], color: discussionPalette[segment.role] };
      y += heights[i];
      return mark;
    });
    return { x: topic.slot*pitch, segments };
  });
}
