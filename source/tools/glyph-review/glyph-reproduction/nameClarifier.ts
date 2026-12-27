type Pair = [number, number];
type Frame = [number, number, number, number];
export type PaperHue = 'blue' | 'teal' | 'orange';

interface Base {
  atlasSize: Pair;
  reference: Frame;
  panel: string;
  anchor: Pair;
  scale: number;
}

export interface PaperStack extends Base {
  mode: 'stack';
  papers: { hue: PaperHue; likelihood: number }[];
  width: number;
  height: number;
  step: number;
  inset: number;
  topInset: number;
  bottomInset: number;
  border: number;
}

export interface VennEvidence extends Base {
  mode: 'venn';
  evidence: 'coauthor' | 'venue';
  left: number;
  right: number;
  color: string;
  radius: number;
  separation: number;
  verticalOffset: number;
  outline: number;
}

export interface IndirectEvidence extends Base {
  mode: 'indirect';
  relativeSize: number;
}

export type NameClarifierData = PaperStack | VennEvidence | IndirectEvidence;

const palette: Record<PaperHue, string> = {
  blue: '#1f77b4',
  teal: '#41b6c4',
  orange: '#ff7f0e',
};

const unit = (value: number) => Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));

export function paperBars(papers: PaperStack['papers'], step: number) {
  return papers.map(({ hue, likelihood }, index) => ({
    y: index * step, fill: palette[hue], opacity: unit(likelihood),
  }));
}

export function vennDisks(left: number, right: number, radius: number, separation: number, verticalOffset: number) {
  return [
    { x: 0, y: 0, radius, opacity: unit(left) },
    { x: separation, y: verticalOffset, radius, opacity: unit(right) },
  ];
}

export function indirectRadius(relativeSize: number) {
  return Number.isFinite(relativeSize) ? Math.max(0, relativeSize) * 4 : 0;
}
