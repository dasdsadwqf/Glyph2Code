import BioFabricLinkGlyph from '../glyph-reproduction/BioFabricLinkGlyph.vue'
import CohortRaincloudGlyph from '../glyph-reproduction/CohortRaincloudGlyph.vue'
import ConceptThreadGlyph from '../glyph-reproduction/ConceptThreadGlyph.vue'
import DoiMetanodeGlyph from '../glyph-reproduction/DoiMetanodeGlyph.vue'
import ECompGlyph from '../glyph-reproduction/ECompGlyph.vue'
import EigenvalueWheelGlyph from '../glyph-reproduction/EigenvalueWheelGlyph.vue'
import InnovationNodeGlyph from '../glyph-reproduction/InnovationNodeGlyph.vue'
import PicturevisScoreGlyph from '../glyph-reproduction/PicturevisScoreGlyph.vue'
import RuleMatrixFidelityGlyph from '../glyph-reproduction/RuleMatrixFidelityGlyph.vue'
import SerendipGlyph from '../glyph-reproduction/SerendipGlyph.vue'
import { biofabricLinkFromRecord } from '../glyph-reproduction/biofabric-link'
import { cohortRaincloudFromRecord } from '../glyph-reproduction/cohort-raincloud'
import { conceptThreadFromRecord } from '../glyph-reproduction/concept-thread'
import { doiMetaFromRecord } from '../glyph-reproduction/doi-metanode'
import { ecompFromRecord } from '../glyph-reproduction/ecomp'
import { eigenvalueWheelFromRecord } from '../glyph-reproduction/eigenvalue-wheel'
import { innovationNodeFromRecord } from '../glyph-reproduction/innovation-node'
import { pictureScoreFromRecord } from '../glyph-reproduction/picturevis-score'
import { ruleMatrixFidelityFromRecord } from '../glyph-reproduction/rulematrix-fidelity'
import { serendipFromRecord } from '../glyph-reproduction/serendip'

export function resolveDomainRecord({ design, style, record, options }: {
  design: string
  style: any
  record: any
  options: any
}): { component: unknown; props: object } | undefined {
  switch (design) {
    case 'biofabric-link': {
      const base = { ...style, categoryStyles: options.categoryStyles, style: { ...style.style, width: options.width } }
      return { component: BioFabricLinkGlyph, props: { data: biofabricLinkFromRecord(base, record, options) } }
    }
    case 'cohort-raincloud':
      return { component: CohortRaincloudGlyph, props: { data: cohortRaincloudFromRecord(style, record, options) } }
    case 'concept-thread':
      return { component: ConceptThreadGlyph, props: { data: conceptThreadFromRecord(style, record, options) } }
    case 'doi-metanode':
      return { component: DoiMetanodeGlyph, props: { data: doiMetaFromRecord(style, record, options) } }
    case 'ecomp-pie':
      return { component: ECompGlyph, props: { data: ecompFromRecord(style, record, options) } }
    case 'eigenvalue-wheel':
      return { component: EigenvalueWheelGlyph, props: { data: eigenvalueWheelFromRecord(record, options) } }
    case 'innovation-node':
      return { component: InnovationNodeGlyph, props: { data: innovationNodeFromRecord(style, record, options) } }
    case 'picturevis-score':
      return { component: PicturevisScoreGlyph, props: {
        data: pictureScoreFromRecord({ ...style, ramp: options.ramp }, record, options),
      } }
    case 'rulematrix-fidelity':
      return { component: RuleMatrixFidelityGlyph, props: { data: ruleMatrixFidelityFromRecord(record, options) } }
    case 'serendip-aggregate':
      return { component: SerendipGlyph, props: { data: serendipFromRecord(style, record, options) } }
    default:
      return undefined
  }
}
