export interface FieldArrowData {
  bearing: number;
  magnitude: number;
}

export interface FlowArrowData extends FieldArrowData {
  profile: 'outline' | 'solid';
}

export function projectFlowArrow(bearing: number, magnitude: number, profile: FlowArrowData['profile']) {
  const length = Math.max(0, Number.isFinite(magnitude) ? magnitude : 0);
  const outline = profile === 'outline';
  const tip = length*.5;
  const tail = -tip;
  const base = tip-length*(outline ? .41 : .25);
  const shaft = length*(outline ? .13 : .067);
  const head = length*(outline ? .235 : .135);
  return {
    angle: (Number.isFinite(bearing) ? bearing : 0) - 90,
    points: [[tail,-shaft],[base,-shaft],[base,-head],[tip,0],[base,head],[base,shaft],[tail,shaft]],
  };
}

export function projectFieldArrow(bearing: number, magnitude: number, centered: boolean) {
  const angle = (Number.isFinite(bearing) ? bearing : 0) - 90;
  const length = Number.isFinite(magnitude) ? Math.max(0,magnitude) : 0;
  const tail = centered ? -length/2 : -5;
  const tip = tail + length;
  return {
    angle, tail, tip,
    base: tip - (centered ? Math.min(13,length*.32) : Math.min(4,length*.5)),
    halfWidth: centered ? Math.min(5.5,length*.11) : Math.min(2.2,length*.33),
  };
}
