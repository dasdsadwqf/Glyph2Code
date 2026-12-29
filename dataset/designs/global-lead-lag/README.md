# global-lead-lag

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/global-lead-lag/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `global-lead-lag` · **Catalog anchor** `43e04a84a5ee-p005-eb9b679aee:1`

How ideas flow across multiple social groups, p. 5, Fig. 5

**Drawing source**  [GlobalLeadLagGlyph.vue](GlobalLeadLagGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "barRatios": [
    0.45479182,
    0.16503554
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs global-lead-lag --example public.png
node evaluation/evaluate.mjs global-lead-lag --reference target.png --index 0
~~~
