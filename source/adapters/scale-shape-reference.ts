import MergeConsistencyGlyph from '../components/MergeConsistencyGlyph.vue'
import ShapeSpaceGlyph from '../components/ShapeSpaceGlyph.vue'
import BrushStrokesGlyph from '../components/BrushStrokesGlyph.vue'
import QvisFlowerGlyph from '../components/QvisFlowerGlyph.vue'
import TenderGlyph from '../components/TenderGlyph.vue'

export function resolveShape({ design, style, record }: {design: string; style: any; record: any}) {
  if (design.startsWith('merge-consistency-')) {
    return { component: MergeConsistencyGlyph, props: { values: { ...style, ...record } } }
  }
  if (design.startsWith('shape-space-')) {
    return { component: ShapeSpaceGlyph, props: { data: { ...style, ...record } } }
  }
  if (design === 'brush-strokes') {
    return { component: BrushStrokesGlyph, props: { data: { ...style, ...record } } }
  }
  if (design === 'qvis-flower') {
    const clusters = style.clusters.map((c: object, i: number) => ({ ...c, matches: record.matches[i] }))
    return { component: QvisFlowerGlyph, props: { data: { ...style, clusters } } }
  }
  if (design.startsWith('tender-')) {
    return { component: TenderGlyph, props: { values: { ...style, ...record } } }
  }
}
