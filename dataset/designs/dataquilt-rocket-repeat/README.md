# dataquilt-rocket-repeat

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `dataquilt-rocket-repeat` · **Catalog anchor** `bac1fe61d714-p006-1ec365a84b:6`

DataQuilt: Extracting Visual Elements from Images to Craft Pictorial Visualizations, p. 6, Fig. 9, panel 9(b)

**Drawing source**  [DataQuiltRocketGlyph.vue](../_shared/data-quilt-rocket/DataQuiltRocketGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "distanceAu": 1
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs dataquilt-rocket-repeat --example public.png
node evaluation/evaluate.mjs dataquilt-rocket-repeat --reference target.png --index 0
~~~
