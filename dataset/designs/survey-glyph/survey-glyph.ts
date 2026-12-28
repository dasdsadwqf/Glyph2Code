type Point = [number, number];

export type SurveyResponse = {
  ratings: number[];
  seconds?: number;
  count?: number;
  selected?: boolean;
};

export type SurveyGlyph = {
  frame: Point;
  origin: Point;
  step: Point;
  rows: number;
  columns: number;
  firstCategory?: number;
  mode: 'answers' | 'time-scaled' | 'duration';
  windowSeconds: number;
  opacity: number;
  gain: number;
  strokeWidth: number;
  responses: SurveyResponse[];
  baseline?: number;
  shade?: { x: number; y: number; width: number; height: number; fill: string };
  labels?: { text: string; at: Point }[];
  sourceEvidence?: string | { title?: string; count?: number };
};

export function surveyEncoding(data: SurveyGlyph) {
  const [x, y] = data.origin;
  const [dx, dy] = data.step;
  const width = (data.columns - 1) * dx;
  const height = (data.rows - 1) * dy;
  const opacity = Math.max(0, Math.min(1, data.opacity));
  const firstCategory = data.firstCategory ?? 0;
  return data.responses.flatMap(response => {
    const elapsed = Math.max(0, response.seconds ?? 0) / Math.max(1, data.windowSeconds);
    const bottom = y + height * Math.min(1, elapsed);
    const points: Point[] = data.mode === 'duration'
      ? [[x, bottom], [x + width, bottom]]
      : response.ratings.map((rating, row) => [
        x + (rating - firstCategory) * dx, y + row * dy * (data.mode === 'time-scaled' ? elapsed : 1),
      ]);
    return points.length < 2 ? [] : [{
      points, opacity: 1 - (1 - opacity) ** (Math.max(0, data.gain) * (response.count ?? 1)),
      width: data.strokeWidth * (response.selected ? 2 : 1),
    }];
  });
}
