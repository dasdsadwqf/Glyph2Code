# directory-tag-overlap

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `directory-tag-overlap` · **Anchor** `17167f39823d-p008-9df248c169:1`

Analysis of large digital collections with interactive visualization, p. 8, Fig. 12

**Drawing source**  [DirectoryTagOverlapGlyph.vue](../../../dataset/glyphs/directory-tag-overlap/DirectoryTagOverlapGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "dominant": 0,
  "overlapAreaFraction": 0.2798706171290997
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py directory-tag-overlap --example public.png
python evaluation/evaluate.py directory-tag-overlap --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/directory-tag-overlap.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
