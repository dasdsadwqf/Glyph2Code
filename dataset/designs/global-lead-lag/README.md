# global-lead-lag

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/global-lead-lag/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `global-lead-lag` · **Catalog anchor** `43e04a84a5ee-p005-eb9b679aee:1`

How ideas flow across multiple social groups, p. 5, Fig. 5

**Drawing source**  [GlobalLeadLagGlyph.vue](GlobalLeadLagGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "barRatios": [
    0.45479182,
    0.16503554
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs global-lead-lag --example public.png
node evaluation/evaluate.mjs global-lead-lag --reference target.png --index 0
~~~
