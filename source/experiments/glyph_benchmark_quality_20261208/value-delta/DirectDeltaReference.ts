import { valueBar, valueSlope } from '../../../tools/glyph-review/glyph-reproduction/value-delta.ts'

type Pair = { kind: 'bar' | 'slope'; start: number; end: number }
type Plate = { viewBox: [number, number, number, number]; ink: string; blurSigma: number }
type BarPlate = Plate & { left: number; baseline: number; width: number; scale: number }
type SlopePlate = Plate & { center: [number, number]; length: number; thickness: number }
type Styles = { bar: BarPlate; slope: SlopePlate }
type Attributes = Record<string, string | number | boolean>

declare const Vue: {
  h: (element: string, attrs: Attributes, children?: unknown[]) => unknown
  defineComponent: (definition: unknown) => unknown
  useId: () => string
}

const component = Vue.defineComponent({
  name: 'DirectDeltaReference',
  props: ['stimulus', 'plates'],
  setup(props: { stimulus: Pair; plates: Styles }) {
    const filterId = Vue.useId()
    return () => {
      const { kind, start, end } = props.stimulus
      const { h } = Vue
      const delta = end - start
      const plate = props.plates[kind]
      const [left, top, width, height] = plate.viewBox
      const filter = h('filter', {
        id: filterId, filterUnits: 'userSpaceOnUse', x: left - 3, y: top - 3,
        width: width + 6, height: height + 6, 'color-interpolation-filters': 'sRGB',
      }, [h('feGaussianBlur', { stdDeviation: plate.blurSigma })])

      let mark: unknown
      if (kind === 'bar') {
        const barPlate = props.plates.bar
        const bar = valueBar(delta, barPlate.baseline, barPlate.scale)
        mark = h('rect', { x: barPlate.left, y: bar.y, width: barPlate.width, height: bar.height, fill: plate.ink })
      } else {
        const slopePlate = props.plates.slope
        const [x1, y1, x2, y2] = valueSlope(delta, slopePlate.center, slopePlate.length)
        mark = h('line', { x1, y1, x2, y2, stroke: plate.ink, 'stroke-width': slopePlate.thickness })
      }
      return h('svg', { viewBox: plate.viewBox.join(' '), role: 'img', 'aria-label': 'Signed delta' }, [
        h('defs', {}, [filter]), h('g', { filter: `url(#${filterId})` }, [mark]),
      ])
    }
  },
})

const reference = {
  resolve(payload: { design: string; record: { stimulus: Pair }; style: { plates: Styles } }) {
    if (payload.design !== 'value-delta') throw new Error(`Unknown signed delta design ${payload.design}`)
    return { component, props: { stimulus: payload.record.stimulus, plates: payload.style.plates } }
  },
}

;(window as Window & { GlyphReference?: typeof reference }).GlyphReference = reference
