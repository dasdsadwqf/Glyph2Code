# symptom-rose

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/symptom-rose/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `symptom-rose` · **Catalog anchor** `74ef261b1dcf-p005-006d345d20:1`

Roses Have Thorns: Understanding the Downside of Oncological Care Delivery Through Visual Analytics and Sequential Rule Mining, p. 5, Fig. 4

**Drawing source**  [SymptomRoseGlyph.vue](SymptomRoseGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "values": [
    0.20204001342210173,
    0.19243920842495396,
    0.26355601873233675,
    0.5859264683275258,
    0.883219513330019,
    0.8862340047858839,
    0.9561105059022612,
    0.9659748780255611,
    0.7000215676979386,
    0.33809796522888563,
    0.156271874603724,
    0.0714694930135126
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs symptom-rose --example public.png
node evaluation/evaluate.mjs symptom-rose --reference target.png --index 0
~~~
