import AcSeekerGlyph from '../../acseeker/AcSeekerGlyph.vue'
import BladderBubbleGlyph from '../../bladder-bubble/BladderBubbleGlyph.vue'
import MetricsVisGlyph from '../../metricsvis/MetricsVisGlyph.vue'
import SchoolCapacityGlyph from '../../school-capacity/SchoolCapacityGlyph.vue'
import SurveyProfileGlyph from '../../survey-profile/SurveyProfileGlyph.vue'
import SymptomRoseGlyph from '../../symptom-rose/SymptomRoseGlyph.vue'
import VasabiTaskGlyph from '../../vasabi-task/VasabiTaskGlyph.vue'
import { acseekerFromRecord } from '../../acseeker/acseeker'
import { bladderBubbleFromVolume } from '../bladder-bubble'
import { metricsFromRecord } from '../../metricsvis/metricsvis'
import { schoolCapacityFromRecord } from '../../school-capacity/school-capacity'
import { surveyProfileFromRecord } from '../../survey-profile/survey-profile'
import { symptomRoseFromRecord } from '../../symptom-rose/symptom-rose'
import { vasabiTaskFromRecord } from '../../vasabi-task/vasabi-task'

export function resolveRecord({ design, style, record, options }: {
  design: string
  style: any
  record: any
  options: any
}): { component: unknown; props: object } | undefined {
  switch (design) {
    case 'acseeker':
      return { component: AcSeekerGlyph, props: { data: acseekerFromRecord({ ...style, ...options }, record) } }
    case 'bladder-bubble':
      return { component: BladderBubbleGlyph, props: {
        data: bladderBubbleFromVolume(style, record.volume, record.cluster, options.areaPerVolume),
      } }
    case 'metricsvis':
      return { component: MetricsVisGlyph, props: { data: metricsFromRecord(style, record, options) } }
    case 'school-capacity':
      return { component: SchoolCapacityGlyph, props: { data: schoolCapacityFromRecord(style, record, options) } }
    case 'survey-profile':
      return { component: SurveyProfileGlyph, props: { data: surveyProfileFromRecord(style, { ...record, domains: options.domains }) } }
    case 'symptom-rose':
      return { component: SymptomRoseGlyph, props: { data: symptomRoseFromRecord(style, record, options) } }
    case 'vasabi-task':
      return { component: VasabiTaskGlyph, props: {
        data: vasabiTaskFromRecord({ ...style, palette: options.palette }, record, options),
      } }
    default:
      return undefined
  }
}
