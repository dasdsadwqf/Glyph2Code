import ArrivalVelocityGlyph from '../glyph-reproduction/ArrivalVelocityGlyph.vue'
import ForVizorFormationGlyph from '../glyph-reproduction/ForVizorFormationGlyph.vue'
import MolecularMotionReliabilityGlyph from '../glyph-reproduction/MolecularMotionReliabilityGlyph.vue'
import PoseCoachGlyph from '../glyph-reproduction/PoseCoachGlyph.vue'
import RacquetEventGlyph from '../glyph-reproduction/RacquetEventGlyph.vue'
import TacMinerGlyph from '../glyph-reproduction/TacMinerGlyph.vue'
import TrajectoryChoiceGlyph from '../glyph-reproduction/TrajectoryChoiceGlyph.vue'
import { arrivalVelocityFromRecord } from '../glyph-reproduction/arrival-velocity'
import { forvizorFormationWithRecord } from '../glyph-reproduction/forvizor-formation'
import { racquetEventFromRecord } from '../glyph-reproduction/racquet-event'
import { tacMinerFromRecord } from '../glyph-reproduction/tac-miner'
import { trajectoryChoiceFromRecord } from '../glyph-reproduction/trajectory-choice'

export function resolveMotionRecord({ design, record, options }: {
  design: string
  record: any
  options: any
}): { component: unknown; props: object } | undefined {
  switch (design) {
    case 'arrival-velocity':
      return { component: ArrivalVelocityGlyph, props: { data: arrivalVelocityFromRecord(record, options) } }
    case 'racquet-event':
      return { component: RacquetEventGlyph, props: { data: racquetEventFromRecord(record, options) } }
    case 'trajectory-choice':
      return { component: TrajectoryChoiceGlyph, props: { data: trajectoryChoiceFromRecord(record, options) } }
    case 'molecular-motion-reliability':
      return { component: MolecularMotionReliabilityGlyph, props: { data: { inputKind: 'record', record, options } } }
    case 'forvizor-formation': {
      const { style, ...projection } = options
      const data = forvizorFormationWithRecord({
        inputKind: 'record', style, options: projection, record: null, display: null, sourceViewport: null,
      }, record)
      return { component: ForVizorFormationGlyph, props: { data } }
    }
    case 'tac-miner': {
      const { strokeOptions, ...appearance } = options
      const event = { ...record, position: null, technique: null, spin: null }
      const data = tacMinerFromRecord({ ...appearance, mode: 'court', options: strokeOptions }, event)
      return { component: TacMinerGlyph, props: { data } }
    }
    case 'pose-coach':
      return { component: PoseCoachGlyph, props: { data: { kind: 'profile', ...options, ...record } } }
    default:
      return undefined
  }
}
