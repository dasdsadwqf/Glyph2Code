# cohort-overlap

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/cohort-overlap/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `cohort-overlap` · **Catalog anchor** `7736e76051ac-p006-74d722582f:1`

Selection Bias Tracking and Detailed Subset Comparison for High-Dimensional Data, p. 6, Fig. 7, panel a

**Drawing source**  [CohortBiasGlyph.vue](../_shared/cohort-bias/CohortBiasGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "baseline": 100.0,
  "focus": 35.81472,
  "intersection": 35.81472
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs cohort-overlap --example public.png
node evaluation/evaluate.mjs cohort-overlap --reference target.png --index 0
~~~
