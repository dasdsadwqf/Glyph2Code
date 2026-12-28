const marks = {
  triangle: { shape: 'polygon', fill: '#fbea48' },
  square: { shape: 'rect', fill: '#648c61' },
  circle: { shape: 'ellipse', fill: '#d26449' },
} as const;

type ClassificationLabel = keyof typeof marks;

export type MuscleClassification = {
  label: ClassificationLabel;
  width: number;
  height: number;
  x: number;
  y: number;
  frame: [number, number];
};

export function classificationMark(label: ClassificationLabel) {
  return marks[label];
}
