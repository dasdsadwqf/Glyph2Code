import SensitivityProjectionGlyph from '../../sensitivity-projection/SensitivityProjectionGlyph.vue'
import LiveRetroSegmentGlyph from '../../liveretro-segment/LiveRetroSegmentGlyph.vue'
import PerceptualScalabilityStateGlyph from '../../perceptual-scalability-state/PerceptualScalabilityStateGlyph.vue'
import GraphSetRelationGlyph from '../../graph-set-relation/GraphSetRelationGlyph.vue'
import type { SensitivityProjectionInput } from '../../sensitivity-projection/sensitivity-projection'
import type { LiveRetroInput } from '../../liveretro-segment/live-retro-segment'
import type { PerceptualScalabilityStateInput } from '../../perceptual-scalability-state/perceptual-scalability-state'
import type { GraphSetRelationInput } from '../../graph-set-relation/graph-set-relation'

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
