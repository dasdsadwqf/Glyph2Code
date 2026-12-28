# cadence-cohort-bias

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `cadence-cohort-bias` · **Catalog anchor** `32b782afa65d-p004-f1e1933c5a:1`

Selection-Bias-Corrected Visualization via Dynamic Reweighting, p. 4, Fig. 3, panel 3(a)

**Drawing source**  [CadenceCohortBiasGlyph.vue](../../glyphs/cadence-cohort-bias/CadenceCohortBiasGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py cadence-cohort-bias --example public.png
python evaluation/evaluate.py cadence-cohort-bias --reference target.png --index 0
~~~
