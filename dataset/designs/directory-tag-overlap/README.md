# directory-tag-overlap

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `directory-tag-overlap` · **Catalog anchor** `17167f39823d-p008-9df248c169:1`

Analysis of large digital collections with interactive visualization, p. 8, Fig. 12

**Drawing source**  [DirectoryTagOverlapGlyph.vue](../../glyphs/directory-tag-overlap/DirectoryTagOverlapGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "dominant": 0,
  "overlapAreaFraction": 0.2798706171290997
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py directory-tag-overlap --example public.png
python evaluation/evaluate.py directory-tag-overlap --reference target.png --index 0
~~~
