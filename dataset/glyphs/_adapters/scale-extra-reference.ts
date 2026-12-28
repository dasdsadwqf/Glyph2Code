import HaviorCasualtyGlyph from '../havior-casualty/HaviorCasualtyGlyph.vue'
import MedChemGlyph from '../med-chem/MedChemGlyph.vue'
import ScalarUncertaintyGlyph from '../scalar-uncertainty/ScalarUncertaintyGlyph.vue'
import FluxFlowThreadGlyph from '../flux-flow-thread/FluxFlowThreadGlyph.vue'
import { medchemFromRecord } from '../med-chem/medchem'
import { scalarUncertaintyFromRecord } from '../scalar-uncertainty/scalar-uncertainty'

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
