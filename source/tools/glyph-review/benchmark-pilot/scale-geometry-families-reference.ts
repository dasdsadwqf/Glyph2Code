import TemporalGlyph from '../glyph-reproduction/TemporalGlyph.vue'
import DistanceAdjustmentGlyph from '../glyph-reproduction/DistanceAdjustmentGlyph.vue'
import RadialLabelsGlyph from '../glyph-reproduction/RadialLabelsGlyph.vue'
import type { TemporalDesign, TemporalSample } from '../glyph-reproduction/temporal'
import type { AdjustmentData } from '../glyph-reproduction/distance-adjustment'

type GeometryFamilyInput = { design: string; style: any; record: any; options: any }

export function resolveGeometryFamily({ design, style, record, options }: GeometryFamilyInput):
  { component: unknown; props: object } | undefined {
  switch (design) {
    case 'temporal-dot':
    case 'temporal-line':
    case 'temporal-bar':
    case 'temporal-star':
    case 'temporal-stripe':
    case 'temporal-clock': {
      const { samples } = record as { samples: TemporalSample[] }
      return {
        component: TemporalGlyph,
        props: { design: style.variant as TemporalDesign, samples, min: options.min, max: options.max },
      }
    }
    case 'distance-chevron':
    case 'distance-continuous':
    case 'distance-cartographic': {
      const { error, angle } = record as { error: number; angle: number }
      const { link, ...display } = options
      const geometry: AdjustmentData = { ...display, error, angle, variant: style.variant, selected: false }
      if (link) {
        const theta = angle * Math.PI / 180
        const [cx, cy] = geometry.center
        const dx = -Math.sin(theta) * link.halfLength
        const dy = Math.cos(theta) * link.halfLength
        geometry.baseline = {
          start: [cx - dx, cy - dy], end: [cx + dx, cy + dy],
          radius: link.radius, strokeWidth: link.strokeWidth, ink: link.ink,
        }
      }
      return { component: DistanceAdjustmentGlyph, props: geometry }
    }
    case 'label-binary':
    case 'label-partial':
    case 'label-segment': {
      const { values } = record as { values: number[] }
      return { component: RadialLabelsGlyph, props: { mode: style.variant, values, colors: options.colors } }
    }
    default:
      return undefined
  }
}
