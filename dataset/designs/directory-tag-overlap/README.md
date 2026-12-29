# directory-tag-overlap

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/directory-tag-overlap/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `directory-tag-overlap` · **Catalog anchor** `17167f39823d-p008-9df248c169:1`

Analysis of large digital collections with interactive visualization, p. 8, Fig. 12

**Drawing source**  [DirectoryTagOverlapGlyph.vue](DirectoryTagOverlapGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "dominant": 0,
  "overlapAreaFraction": 0.2798706171290997
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs directory-tag-overlap --example public.png
node evaluation/evaluate.mjs directory-tag-overlap --reference target.png --index 0
~~~
