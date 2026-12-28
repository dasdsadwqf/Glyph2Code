# dataquilt-rocket-repeat

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/dataquilt-rocket-repeat/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `dataquilt-rocket-repeat` · **Catalog anchor** `bac1fe61d714-p006-1ec365a84b:6`

DataQuilt: Extracting Visual Elements from Images to Craft Pictorial Visualizations, p. 6, Fig. 9, panel 9(b)

**Drawing source**  [DataQuiltRocketGlyph.vue](../_shared/data-quilt-rocket/DataQuiltRocketGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "distanceAu": 1
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs dataquilt-rocket-repeat --example public.png
node evaluation/evaluate.mjs dataquilt-rocket-repeat --reference target.png --index 0
~~~
