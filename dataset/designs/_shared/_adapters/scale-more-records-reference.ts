import ConToViGlyph from '../../contovi-argumentation/ConToViGlyph.vue'
import DataopsyGlyph from '../dataopsy/DataopsyGlyph.vue'
import FootballPositionGlyph from '../../football-position/FootballPositionGlyph.vue'
import ParallelTopicsGlyph from '../../parallel-topics/ParallelTopicsGlyph.vue'
import SgRadGlyph from '../../sg-rad/SgRadGlyph.vue'
import TennisOutcomeGlyph from '../../tennivis/TennisOutcomeGlyph.vue'
import TonalHarmonyGlyph from '../../tonal-harmony/TonalHarmonyGlyph.vue'
import TraSculptorGlyph from '../../trasculptor-road/TraSculptorGlyph.vue'
import { contoviFromAnnotations } from '../../contovi-argumentation/contovi'
import { dataopsyFromRecord } from '../dataopsy/dataopsy'
import { footballPositionFromRecord } from '../../football-position/football-position'
import { parallelTopicsFromRecord } from '../../parallel-topics/parallel-topics'
import { sgRadFromCounts } from '../../sg-rad/sg-rad'
import { tennisFromRecord } from '../../tennivis/tennivis'
import { tonalFromRecord } from '../../tonal-harmony/tonal-harmony'
import { roadFromRecord } from '../../trasculptor-road/trasculptor-road'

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
