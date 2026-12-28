import BioFabricLinkGlyph from '../components/BioFabricLinkGlyph.vue'
import CohortRaincloudGlyph from '../components/CohortRaincloudGlyph.vue'
import ConceptThreadGlyph from '../components/ConceptThreadGlyph.vue'
import DoiMetanodeGlyph from '../components/DoiMetanodeGlyph.vue'
import ECompGlyph from '../components/ECompGlyph.vue'
import EigenvalueWheelGlyph from '../components/EigenvalueWheelGlyph.vue'
import InnovationNodeGlyph from '../components/InnovationNodeGlyph.vue'
import PicturevisScoreGlyph from '../components/PicturevisScoreGlyph.vue'
import RuleMatrixFidelityGlyph from '../components/RuleMatrixFidelityGlyph.vue'
import SerendipGlyph from '../components/SerendipGlyph.vue'
import { biofabricLinkFromRecord } from '../components/biofabric-link'
import { cohortRaincloudFromRecord } from '../components/cohort-raincloud'
import { conceptThreadFromRecord } from '../components/concept-thread'
import { doiMetaFromRecord } from '../components/doi-metanode'
import { ecompFromRecord } from '../components/ecomp'
import { eigenvalueWheelFromRecord } from '../components/eigenvalue-wheel'
import { innovationNodeFromRecord } from '../components/innovation-node'
import { pictureScoreFromRecord } from '../components/picturevis-score'
import { ruleMatrixFidelityFromRecord } from '../components/rulematrix-fidelity'
import { serendipFromRecord } from '../components/serendip'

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
