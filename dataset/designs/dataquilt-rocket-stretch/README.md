# dataquilt-rocket-stretch

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `dataquilt-rocket-stretch` · **Catalog anchor** `bac1fe61d714-p001-9eb0307711:1`

DataQuilt: Extracting Visual Elements from Images to Craft Pictorial Visualizations, p. 1, Fig. 1

**Drawing source**  [DataQuiltRocketGlyph.vue](../_shared/data-quilt-rocket/DataQuiltRocketGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "distanceAu": 0.39
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs dataquilt-rocket-stretch --example public.png
node evaluation/evaluate.mjs dataquilt-rocket-stretch --reference target.png --index 0
~~~
