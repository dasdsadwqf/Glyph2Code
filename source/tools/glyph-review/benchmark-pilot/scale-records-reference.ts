import AcSeekerGlyph from '../glyph-reproduction/AcSeekerGlyph.vue'
import BladderBubbleGlyph from '../glyph-reproduction/BladderBubbleGlyph.vue'
import MetricsVisGlyph from '../glyph-reproduction/MetricsVisGlyph.vue'
import SchoolCapacityGlyph from '../glyph-reproduction/SchoolCapacityGlyph.vue'
import SurveyProfileGlyph from '../glyph-reproduction/SurveyProfileGlyph.vue'
import SymptomRoseGlyph from '../glyph-reproduction/SymptomRoseGlyph.vue'
import VasabiTaskGlyph from '../glyph-reproduction/VasabiTaskGlyph.vue'
import { acseekerFromRecord } from '../glyph-reproduction/acseeker'
import { bladderBubbleFromVolume } from '../glyph-reproduction/bladder-bubble'
import { metricsFromRecord } from '../glyph-reproduction/metricsvis'
import { schoolCapacityFromRecord } from '../glyph-reproduction/school-capacity'
import { surveyProfileFromRecord } from '../glyph-reproduction/survey-profile'
import { symptomRoseFromRecord } from '../glyph-reproduction/symptom-rose'
import { vasabiTaskFromRecord } from '../glyph-reproduction/vasabi-task'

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
