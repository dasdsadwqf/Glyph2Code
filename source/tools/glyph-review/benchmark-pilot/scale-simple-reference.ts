import WelfareGlyph from '../glyph-reproduction/WelfareGlyph.vue'
import DegreeGlyph from '../glyph-reproduction/DegreeGlyph.vue'
import PhenoGlyph from '../glyph-reproduction/PhenoGlyph.vue'
import RhythmPieGlyph from '../glyph-reproduction/RhythmPieGlyph.vue'
import FsdsMembershipGlyph from '../glyph-reproduction/FsdsMembershipGlyph.vue'
import LinearSegmentGlyph from '../glyph-reproduction/LinearSegmentGlyph.vue'
import IquantFactorsGlyph from '../glyph-reproduction/IquantFactorsGlyph.vue'

function withData(component: unknown, data: unknown) {
  return { component, props: { data } }
}

export function resolveSimple({ design, style, record }: {design:string; style:any; record:any}) {
  switch (design) {
    case 'matching-welfare':
      return withData(WelfareGlyph, {
        ...style, rootWelfare: record.rootWelfare,
        levels: style.levels.map((level: {groups: object[]}, i: number) => ({
          ...level, groups: level.groups.map((group, j) => ({ ...group, value: record.groups[i][j] })),
        })),
      })
    case 'degree-field':
      return withData(DegreeGlyph, { ...style, ...record })
    case 'phenostacks':
      return { component: PhenoGlyph, props: { observation: record.observation } }
    case 'rhythm-pie':
      return { component: RhythmPieGlyph, props: { colors: style.colors, weights: record.weights } }
    case 'fsds-membership':
      return withData(FsdsMembershipGlyph, { ...style, ...record })
    case 'linear-segment':
      return withData(LinearSegmentGlyph, {
        ...style, coverage: record.coverage, seeds: record.seeds, seedClass: record.seedClass, accuracy: record.accuracy,
        classes: style.classes.map((entry: {color: string}, i: number) => ({ weight: record.classWeights[i], color: entry.color })),
      })
    case 'iquant-factors':
      return withData(IquantFactorsGlyph, {
        ...style, factors: style.factors.map((entry: object, i: number) => ({ ...entry, ...record.factors[i] })),
      })
  }
}
