# provenance-attribute

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/provenance-attribute/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `provenance-attribute` · **Catalog anchor** `ab38a82422b8-p004-b8fbe88c53:1`

Utilizing Provenance as an Attribute for Visual Data Analysis: A Design Probe With ProvenanceLens, p. 4, Fig. 2, panel A

**Drawing source**  [ProvenancePositionGlyph.vue](ProvenancePositionGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "valuePercent": 0
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs provenance-attribute --example public.png
node evaluation/evaluate.mjs provenance-attribute --reference target.png --index 0
~~~
