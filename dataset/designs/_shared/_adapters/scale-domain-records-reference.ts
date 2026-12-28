import BioFabricLinkGlyph from '../../biofabric-link/BioFabricLinkGlyph.vue'
import CohortRaincloudGlyph from '../../cohort-raincloud/CohortRaincloudGlyph.vue'
import ConceptThreadGlyph from '../../concept-thread/ConceptThreadGlyph.vue'
import DoiMetanodeGlyph from '../../doi-metanode/DoiMetanodeGlyph.vue'
import ECompGlyph from '../ECompGlyph.vue'
import EigenvalueWheelGlyph from '../../eigenvalue-wheel/EigenvalueWheelGlyph.vue'
import InnovationNodeGlyph from '../../innovation-node/InnovationNodeGlyph.vue'
import PicturevisScoreGlyph from '../../picturevis-score/PicturevisScoreGlyph.vue'
import RuleMatrixFidelityGlyph from '../../rulematrix-fidelity/RuleMatrixFidelityGlyph.vue'
import SerendipGlyph from '../../serendip-aggregate/SerendipGlyph.vue'
import { biofabricLinkFromRecord } from '../../biofabric-link/biofabric-link'
import { cohortRaincloudFromRecord } from '../../cohort-raincloud/cohort-raincloud'
import { conceptThreadFromRecord } from '../concept-thread'
import { doiMetaFromRecord } from '../../doi-metanode/doi-metanode'
import { ecompFromRecord } from '../ecomp-bars/ecomp'
import { eigenvalueWheelFromRecord } from '../../eigenvalue-wheel/eigenvalue-wheel'
import { innovationNodeFromRecord } from '../../innovation-node/innovation-node'
import { pictureScoreFromRecord } from '../../picturevis-score/picturevis-score'
import { ruleMatrixFidelityFromRecord } from '../../rulematrix-fidelity/rulematrix-fidelity'
import { serendipFromRecord } from '../../serendip-aggregate/serendip'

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
