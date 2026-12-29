# cadence-cohort-bias

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/cadence-cohort-bias/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `cadence-cohort-bias` · **Catalog anchor** `32b782afa65d-p004-f1e1933c5a:1`

Selection-Bias-Corrected Visualization via Dynamic Reweighting, p. 4, Fig. 3, panel 3(a)

**Drawing source**  [CadenceCohortBiasGlyph.vue](CadenceCohortBiasGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "record": {
    "id": "example-cohort-1",
    "cohortSize": 341,
    "distance": null
  },
  "context": {}
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs cadence-cohort-bias --example public.png
node evaluation/evaluate.mjs cadence-cohort-bias --reference target.png --index 0
~~~
