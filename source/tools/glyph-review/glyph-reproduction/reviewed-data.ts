export const unit = (value: number) => Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;

export type SkylineDesign = 'radius' | 'color' | 'star';
export interface SkylineData {
  /** Ten attributes normalized to [0, 1], in paper order. */
  attributes: readonly number[];
  dominatingScore: number;
}

export const skylineFrames = {
  radius: { width: 224, height: 175, x: 108.5, y: 101, max: 113 },
  color: { width: 157, height: 153, x: 77.4, y: 76.1, max: 73.3 },
  star: { width: 205, height: 153, x: 102, y: 88.5, max: 100 },
} as const;

// Visual estimates for the paper crops, on each design's own normalized scale.
export const skylineReference: Record<SkylineDesign, SkylineData> = {
  radius: { attributes: [98, 68, 113, 50, 73, 56, 66, 110, 52, 87].map(r => (r - 19) / 94), dominatingScore: .31 },
  color: { attributes: [.8, .4, 1, .05, .4, .05, .2, 1, .05, .6], dominatingScore: .74 },
  star: { attributes: [1, .36, .75, .87, .49, .99, .37, .62, .38, .49], dominatingScore: .85 },
};

export interface ReactionData {
  duration: number;
  totalDuration: number;
  yield: number;
  totalYield: number;
  difficulty: readonly [reactants: number, instrument: number, operations: number];
}

export const reactionReference: ReactionData = {
  duration: 66 / 196, totalDuration: 161 / 196, yield: 105 / 196, totalYield: 78 / 196,
  difficulty: [.8, .85, .9],
};
