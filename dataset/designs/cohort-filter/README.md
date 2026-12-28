# cohort-filter

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/cohort-filter/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `cohort-filter` · **Catalog anchor** `7736e76051ac-p005-4c12c8b3b5:17`

Selection Bias Tracking and Detailed Subset Comparison for High-Dimensional Data, p. 5, Fig. 5

**Drawing source**  [CohortBiasGlyph.vue](../_shared/cohort-bias/CohortBiasGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "drift": 0.8479012399309414,
  "excludedShown": false,
  "outgoingDrift": [
    0.45008883216545315,
    0.07537613012806199
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs cohort-filter --example public.png
node evaluation/evaluate.mjs cohort-filter --reference target.png --index 0
~~~
