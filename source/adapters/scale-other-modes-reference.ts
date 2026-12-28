import SensitivityProjectionGlyph from '../components/SensitivityProjectionGlyph.vue'
import LiveRetroSegmentGlyph from '../components/LiveRetroSegmentGlyph.vue'
import PerceptualScalabilityStateGlyph from '../components/PerceptualScalabilityStateGlyph.vue'
import GraphSetRelationGlyph from '../components/GraphSetRelationGlyph.vue'
import type { SensitivityProjectionInput } from '../components/sensitivity-projection'
import type { LiveRetroInput } from '../components/live-retro-segment'
import type { PerceptualScalabilityStateInput } from '../components/perceptual-scalability-state'
import type { GraphSetRelationInput } from '../components/graph-set-relation'

type OtherModeInput = { design: string; style: any; record: any; options: any }

export function resolveOtherMode({ design, style, record, options }: OtherModeInput):
  { component: unknown; props: object } | undefined {
  const inputKind = 'record' as const
  switch (design) {
    case 'sensitivity-projection-line':
    case 'sensitivity-projection-fan':
    case 'sensitivity-projection-star': {
      const data: SensitivityProjectionInput = { inputKind, record, options, variant: style.variant }
      return { component: SensitivityProjectionGlyph, props: { data } }
    }
    case 'liveretro-segment-radar':
    case 'liveretro-segment-tri-modal': {
      const data: LiveRetroInput = {
        inputKind, variant: style.variant,
        record: { chronologicalPosition: null, expressions: null, primaryExpression: null, ...record },
      }
      return { component: LiveRetroSegmentGlyph, props: { data } }
    }
    case 'perceptual-scalability-state-bars':
    case 'perceptual-scalability-state-graphs': {
      const data: PerceptualScalabilityStateInput = { inputKind, record, mode: style.mode, frame: options.frame }
      return { component: PerceptualScalabilityStateGlyph, props: { data } }
    }
    case 'graph-set-relation-histogram':
    case 'graph-set-relation-area': {
      const data: GraphSetRelationInput = { inputKind, record, layout: { ...options, mode: style.mode } }
      return { component: GraphSetRelationGlyph, props: { data } }
    }
    default:
      return undefined
  }
}
