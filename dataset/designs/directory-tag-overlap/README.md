# directory-tag-overlap

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/directory-tag-overlap/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `directory-tag-overlap` · **Catalog anchor** `17167f39823d-p008-9df248c169:1`

Analysis of large digital collections with interactive visualization, p. 8, Fig. 12

**Drawing source**  [DirectoryTagOverlapGlyph.vue](DirectoryTagOverlapGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "dominant": 0,
  "overlapAreaFraction": 0.2798706171290997
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs directory-tag-overlap --example public.png
node evaluation/evaluate.mjs directory-tag-overlap --reference target.png --index 0
~~~
