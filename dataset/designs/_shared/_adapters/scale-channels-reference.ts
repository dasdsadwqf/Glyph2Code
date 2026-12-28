import BivariateGlyph from '../bivariate/BivariateGlyph.vue'
import HaviorThermoGlyph from '../../havior-thermo/HaviorThermoGlyph.vue'
import HaviorTopicGlyph from '../../havior-topic/HaviorTopicGlyph.vue'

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
