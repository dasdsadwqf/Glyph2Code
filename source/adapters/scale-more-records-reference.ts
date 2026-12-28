import ConToViGlyph from '../components/ConToViGlyph.vue'
import DataopsyGlyph from '../components/DataopsyGlyph.vue'
import FootballPositionGlyph from '../components/FootballPositionGlyph.vue'
import ParallelTopicsGlyph from '../components/ParallelTopicsGlyph.vue'
import SgRadGlyph from '../components/SgRadGlyph.vue'
import TennisOutcomeGlyph from '../components/TennisOutcomeGlyph.vue'
import TonalHarmonyGlyph from '../components/TonalHarmonyGlyph.vue'
import TraSculptorGlyph from '../components/TraSculptorGlyph.vue'
import { contoviFromAnnotations } from '../components/contovi'
import { dataopsyFromRecord } from '../components/dataopsy'
import { footballPositionFromRecord } from '../components/football-position'
import { parallelTopicsFromRecord } from '../components/parallel-topics'
import { sgRadFromCounts } from '../components/sg-rad'
import { tennisFromRecord } from '../components/tennivis'
import { tonalFromRecord } from '../components/tonal-harmony'
import { roadFromRecord } from '../components/trasculptor-road'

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
