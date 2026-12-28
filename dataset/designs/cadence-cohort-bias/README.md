# cadence-cohort-bias

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/cadence-cohort-bias/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `cadence-cohort-bias` · **Catalog anchor** `32b782afa65d-p004-f1e1933c5a:1`

Selection-Bias-Corrected Visualization via Dynamic Reweighting, p. 4, Fig. 3, panel 3(a)

**Drawing source**  [CadenceCohortBiasGlyph.vue](CadenceCohortBiasGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs cadence-cohort-bias --example public.png
node evaluation/evaluate.mjs cadence-cohort-bias --reference target.png --index 0
~~~
