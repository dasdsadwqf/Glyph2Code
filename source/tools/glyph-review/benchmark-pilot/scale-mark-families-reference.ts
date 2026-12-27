import MaterialGranularityGlyph from '../glyph-reproduction/MaterialGranularityGlyph.vue'
import TensorGlyph from '../glyph-reproduction/TensorGlyph.vue'
import type { MaterialMode } from '../glyph-reproduction/material-granularity'
import type { TensorOrientation, TensorShape } from '../glyph-reproduction/tensor'

type MarkFamilyInput = { design: string; style: any; record: any; options: any }

export function resolveMarkFamily({ design, style, record, options }: MarkFamilyInput):
  { component: unknown; props: object } | undefined {
  switch (design) {
    case 'material-counted-metaphor':
    case 'material-number':
    case 'material-dots':
    case 'material-metaphor':
    case 'material-hue':
    case 'material-pictogram': {
      const { level } = record as { level: number }
      return { component: MaterialGranularityGlyph, props: { mode: style.mode as MaterialMode, level } }
    }
    case 'tensor-box':
    case 'tensor-cylinder':
    case 'tensor-ellipsoid':
    case 'tensor-superellipsoid': {
      const { uniaxiality, biaxiality, orientation } = record as {
        uniaxiality: number
        biaxiality: number
        orientation: TensorOrientation
      }
      return {
        component: TensorGlyph,
        props: {
          shape: style.shape as TensorShape, referenceExtent: options.referenceExtent,
          uniaxiality, biaxiality, orientation,
        },
      }
    }
    default:
      return undefined
  }
}
