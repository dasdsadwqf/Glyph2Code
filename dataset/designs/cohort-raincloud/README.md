# cohort-raincloud

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/cohort-raincloud/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `cohort-raincloud` · **Catalog anchor** `1550da4c6fc9-p005-6b181c1733:1`

Visual cohort comparison for spatial single-cell omics-data, p. 5, Fig. 5, panel a

**Drawing source**  [CohortRaincloudGlyph.vue](CohortRaincloudGlyph.vue)

**Public record**  See `variants.default.contract.example` in the [design record](design.json).

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs cohort-raincloud --example public.png
node evaluation/evaluate.mjs cohort-raincloud --reference target.png --index 0
~~~
