import BivariateGlyph from '../glyph-reproduction/BivariateGlyph.vue'
import HaviorThermoGlyph from '../glyph-reproduction/HaviorThermoGlyph.vue'
import HaviorTopicGlyph from '../glyph-reproduction/HaviorTopicGlyph.vue'

export function resolveChannel({ design, style, record }: {design: string; style: any; record: any}) {
  if (design.startsWith('bivariate-')) {
    return { component: BivariateGlyph, props: { variant: style.variant, ...record } }
  }
  if (design === 'havior-thermo') {
    return { component: HaviorThermoGlyph, props: { data: { ...style, ...record } } }
  }
  if (design === 'havior-topic') {
    return { component: HaviorTopicGlyph, props: { data: { ...style, ...record } } }
  }
}
