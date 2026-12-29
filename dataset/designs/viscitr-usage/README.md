# viscitr-usage

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/viscitr-usage/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `viscitr-usage` · **Catalog anchor** `21b0be17ab8e-p008-cd9fd049fb:1`

ViSCitR: Visual Summarization and Comparison of Hotel Reviews, p. 8, Fig. table 3, panel point of interest

**Drawing source**  [ViSCitRGlyph.vue](../_shared/vi-s-cit-r/ViSCitRGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "participant": "L1",
  "usage": 2
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs viscitr-usage --example public.png
node evaluation/evaluate.mjs viscitr-usage --reference target.png --index 0
~~~
