# hypnos

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/hypnos/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `hypnos` · **Reference source** `4742efa5c9df-p006-29058fb5a0:3` · **Catalog anchor** `4742efa5c9df-p006-29058fb5a0:1`

HYPNOS: Interactive Data Lineage Tracing for Data Transformation Scripts, p. 6, Fig. 3, panel b

**Drawing source**  [HypnosGlyph.vue](HypnosGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "removedColumn": 1,
  "columnOrder": "abc",
  "rowRetained": [
    true,
    true,
    false
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs hypnos --example public.png
node evaluation/evaluate.mjs hypnos --reference target.png --index 0
~~~
