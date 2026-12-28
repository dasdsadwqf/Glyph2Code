import HaviorCasualtyGlyph from '../components/HaviorCasualtyGlyph.vue'
import MedChemGlyph from '../components/MedChemGlyph.vue'
import ScalarUncertaintyGlyph from '../components/ScalarUncertaintyGlyph.vue'
import FluxFlowThreadGlyph from '../components/FluxFlowThreadGlyph.vue'
import { medchemFromRecord } from '../components/medchem'
import { scalarUncertaintyFromRecord } from '../components/scalar-uncertainty'

export function resolveExtra({ design, style, record, options }: {
  design: string
  style: any
  record: any
  options: any
}) {
  if (design.startsWith('medchem-')) {
    return { component: MedChemGlyph, props: { data: medchemFromRecord(style, record, options) } }
  }
  if (design === 'havior-pie' || design === 'havior-coxcomb' || design === 'havior-target') {
    return { component: HaviorCasualtyGlyph, props: { data: { ...style, values: record.values } } }
  }
  if (design.startsWith('scalar-uncertainty-')) {
    return { component: ScalarUncertaintyGlyph, props: { data: scalarUncertaintyFromRecord(style, record, options) } }
  }
  if (design === 'fluxflow-thread') {
    return { component: FluxFlowThreadGlyph, props: { data: { inputKind: 'record', record, options } } }
  }
}
