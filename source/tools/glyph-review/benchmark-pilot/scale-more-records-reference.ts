import ConToViGlyph from '../glyph-reproduction/ConToViGlyph.vue'
import DataopsyGlyph from '../glyph-reproduction/DataopsyGlyph.vue'
import FootballPositionGlyph from '../glyph-reproduction/FootballPositionGlyph.vue'
import ParallelTopicsGlyph from '../glyph-reproduction/ParallelTopicsGlyph.vue'
import SgRadGlyph from '../glyph-reproduction/SgRadGlyph.vue'
import TennisOutcomeGlyph from '../glyph-reproduction/TennisOutcomeGlyph.vue'
import TonalHarmonyGlyph from '../glyph-reproduction/TonalHarmonyGlyph.vue'
import TraSculptorGlyph from '../glyph-reproduction/TraSculptorGlyph.vue'
import { contoviFromAnnotations } from '../glyph-reproduction/contovi'
import { dataopsyFromRecord } from '../glyph-reproduction/dataopsy'
import { footballPositionFromRecord } from '../glyph-reproduction/football-position'
import { parallelTopicsFromRecord } from '../glyph-reproduction/parallel-topics'
import { sgRadFromCounts } from '../glyph-reproduction/sg-rad'
import { tennisFromRecord } from '../glyph-reproduction/tennivis'
import { tonalFromRecord } from '../glyph-reproduction/tonal-harmony'
import { roadFromRecord } from '../glyph-reproduction/trasculptor-road'

export function resolveMoreRecord({ design, style, record, options }: {
  design: string
  style: any
  record: any
  options: any
}): { component: unknown; props: object } | undefined {
  switch (design) {
    case 'contovi-argumentation': {
      const data = {
        ...style,
        ...contoviFromAnnotations(record.words, record.reasonWords, record.conclusionWords, record.stanceHits),
        referenceLength: options.referenceLength,
        referenceRadius: options.referenceRadius,
        sizeEncoding: 'area' as const,
      }
      return { component: ConToViGlyph, props: { data } }
    }
    case 'dataopsy-aggregate':
      return { component: DataopsyGlyph, props: { data: dataopsyFromRecord(style, record, options) } }
    case 'football-position':
      return { component: FootballPositionGlyph, props: { data: footballPositionFromRecord(style, record, options) } }
    case 'parallel-topics':
      return { component: ParallelTopicsGlyph, props: {
        data: parallelTopicsFromRecord({ ...style, startAngle: options.startAngle }, record, options),
      } }
    case 'sg-rad': {
      const { attributes } = sgRadFromCounts(record.attributes, record.combination, record.population)
      return { component: SgRadGlyph, props: { data: { ...style, colorMode: options.colorMode, attributes } } }
    }
    case 'tennivis':
      return { component: TennisOutcomeGlyph, props: {
        data: tennisFromRecord({ ...style, tickStep: options.tickStep }, record, options),
      } }
    case 'tonal-harmony':
      return { component: TonalHarmonyGlyph, props: { data: tonalFromRecord(style, record, options) } }
    case 'trasculptor-road':
      return { component: TraSculptorGlyph, props: { data: roadFromRecord(style, record, options) } }
    default:
      return undefined
  }
}
