# cohort-raincloud

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/cohort-raincloud/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `cohort-raincloud` · **Catalog anchor** `1550da4c6fc9-p005-6b181c1733:1`

Visual cohort comparison for spatial single-cell omics-data, p. 5, Fig. 5, panel a

**Drawing source**  [CohortRaincloudGlyph.vue](CohortRaincloudGlyph.vue)

**Public record**  Open the full example field in [contract.json](public-example/contract.json). The record is too long to display here.

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs cohort-raincloud --example public.png
node evaluation/evaluate.mjs cohort-raincloud --reference target.png --index 0
~~~
