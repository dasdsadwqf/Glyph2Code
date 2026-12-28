import AcSeekerGlyph from '../components/AcSeekerGlyph.vue'
import BladderBubbleGlyph from '../components/BladderBubbleGlyph.vue'
import MetricsVisGlyph from '../components/MetricsVisGlyph.vue'
import SchoolCapacityGlyph from '../components/SchoolCapacityGlyph.vue'
import SurveyProfileGlyph from '../components/SurveyProfileGlyph.vue'
import SymptomRoseGlyph from '../components/SymptomRoseGlyph.vue'
import VasabiTaskGlyph from '../components/VasabiTaskGlyph.vue'
import { acseekerFromRecord } from '../components/acseeker'
import { bladderBubbleFromVolume } from '../components/bladder-bubble'
import { metricsFromRecord } from '../components/metricsvis'
import { schoolCapacityFromRecord } from '../components/school-capacity'
import { surveyProfileFromRecord } from '../components/survey-profile'
import { symptomRoseFromRecord } from '../components/symptom-rose'
import { vasabiTaskFromRecord } from '../components/vasabi-task'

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
