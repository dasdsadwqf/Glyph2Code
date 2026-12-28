// Apply Figure 7(a)'s fixed final-stage display projection to the model's statistical circles.
const getUnprojectedNoodles = GlyphReference.resolve
GlyphReference = {
  resolve(payload) {
    const { options } = payload
    const base = getUnprojectedNoodles({ ...payload, options: { recordProp: 'data' } })
    const [width, height] = options.frame
    const [center] = options.center
    const data = {
      ...base.props.data,
      layout: { ...base.props.data.layout, frame: options.frame, center: options.center, spacing: options.spacing },
    }
    const projected = Vue.defineComponent({
      name: 'NoodlesProjectedGlyph',
      setup() {
        return () => Vue.h('svg', { viewBox: '0 0 ' + width + ' ' + height, role: 'img' }, [
          Vue.h('rect', { width, height, fill: '#000000' }),
          Vue.h('g', {
            'data-source-projection': '',
            transform: 'translate(' + center + ' 0) scale(' + options.projectionX + ' 1) translate(-' + center + ' 0)',
          }, [Vue.h(base.component, { ...base.props, data })]),
        ])
      },
    })
    return { component: projected, props: {} }
  },
}
