import HaviorCasualtyGlyph from '../glyph-reproduction/HaviorCasualtyGlyph.vue'
import MedChemGlyph from '../glyph-reproduction/MedChemGlyph.vue'
import ScalarUncertaintyGlyph from '../glyph-reproduction/ScalarUncertaintyGlyph.vue'
import FluxFlowThreadGlyph from '../glyph-reproduction/FluxFlowThreadGlyph.vue'
import { medchemFromRecord } from '../glyph-reproduction/medchem'
import { scalarUncertaintyFromRecord } from '../glyph-reproduction/scalar-uncertainty'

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
