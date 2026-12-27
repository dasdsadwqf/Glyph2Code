import PlanningProductGlyph from '../glyph-reproduction/PlanningProductGlyph.vue'
import WallShearStressGlyph from '../glyph-reproduction/WallShearStressGlyph.vue'
import CPVisEngagementGlyph from '../glyph-reproduction/CPVisEngagementGlyph.vue'
import {
  planningProductFromRecord,
  type PlanningProductData,
  type PlanningProductOptions,
  type PlanningProductRecord,
} from '../glyph-reproduction/planning-product'
import { wallShearStressFromRecord, type WallShearStressOptions } from '../glyph-reproduction/wall-shear-stress'
import { cpvisEngagementFromRecord } from '../glyph-reproduction/cpvis-engagement'

type ModeReferenceInput = { design: string; style: any; record: any; options: any }

export function resolveMode({ design, style, record, options }: ModeReferenceInput):
  { component: unknown; props: object } | undefined {
  switch (design) {
    case 'planning-product-fixed':
    case 'planning-product-pie':
    case 'planning-product-variance-line': {
      const { product, referenceProducts } = record as {
        product: PlanningProductRecord
        referenceProducts: PlanningProductRecord[]
      }
      const base: PlanningProductData = {
        ...style, inputKind: 'record', display: null, record: null, referenceProducts: null, options: null,
      }
      const data = planningProductFromRecord(base, product, referenceProducts, options as PlanningProductOptions)
      return { component: PlanningProductGlyph, props: { data } }
    }
    case 'wall-shear-stress-disk':
    case 'wall-shear-stress-flower':
    case 'wall-shear-stress-web': {
      const data = wallShearStressFromRecord(record, options as WallShearStressOptions)
      return { component: WallShearStressGlyph, props: { data } }
    }
    case 'cpvis-engagement-circular':
    case 'cpvis-engagement-flower': {
      const data = cpvisEngagementFromRecord({ ...record, variant: style.variant }, { frame: style.frame })
      return { component: CPVisEngagementGlyph, props: { data } }
    }
    default:
      return undefined
  }
}
