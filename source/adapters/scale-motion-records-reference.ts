import ArrivalVelocityGlyph from '../components/ArrivalVelocityGlyph.vue'
import ForVizorFormationGlyph from '../components/ForVizorFormationGlyph.vue'
import MolecularMotionReliabilityGlyph from '../components/MolecularMotionReliabilityGlyph.vue'
import PoseCoachGlyph from '../components/PoseCoachGlyph.vue'
import RacquetEventGlyph from '../components/RacquetEventGlyph.vue'
import TacMinerGlyph from '../components/TacMinerGlyph.vue'
import TrajectoryChoiceGlyph from '../components/TrajectoryChoiceGlyph.vue'
import { arrivalVelocityFromRecord } from '../components/arrival-velocity'
import { forvizorFormationWithRecord } from '../components/forvizor-formation'
import { racquetEventFromRecord } from '../components/racquet-event'
import { tacMinerFromRecord } from '../components/tac-miner'
import { trajectoryChoiceFromRecord } from '../components/trajectory-choice'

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
