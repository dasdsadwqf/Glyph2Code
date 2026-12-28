import PlanningProductGlyph from '../../planning-product/PlanningProductGlyph.vue'
import WallShearStressGlyph from '../../wall-shear-stress/WallShearStressGlyph.vue'
import CPVisEngagementGlyph from '../../cpvis-engagement/CPVisEngagementGlyph.vue'
import {
  planningProductFromRecord,
  type PlanningProductData,
  type PlanningProductOptions,
  type PlanningProductRecord,
} from '../../planning-product/planning-product'
import { wallShearStressFromRecord, type WallShearStressOptions } from '../../wall-shear-stress/wall-shear-stress'
import { cpvisEngagementFromRecord } from '../../cpvis-engagement/cpvis-engagement'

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
