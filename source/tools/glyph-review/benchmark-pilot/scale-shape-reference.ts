import MergeConsistencyGlyph from '../glyph-reproduction/MergeConsistencyGlyph.vue'
import ShapeSpaceGlyph from '../glyph-reproduction/ShapeSpaceGlyph.vue'
import BrushStrokesGlyph from '../glyph-reproduction/BrushStrokesGlyph.vue'
import QvisFlowerGlyph from '../glyph-reproduction/QvisFlowerGlyph.vue'
import TenderGlyph from '../glyph-reproduction/TenderGlyph.vue'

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
