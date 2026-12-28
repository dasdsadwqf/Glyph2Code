# dataquilt-coffee

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/dataquilt-coffee/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

This example uses source artwork. [Restore it locally](../../../PROTOCOL.md#local-artwork) with your own document.

**Design** `dataquilt-coffee` · **Catalog anchor** `bac1fe61d714-p001-9eb0307711:9`

DataQuilt: Extracting Visual Elements from Images to Craft Pictorial Visualizations, p. 1, Fig. 1

**Drawing source**  [DataQuiltCoffeeGlyph.vue](DataQuiltCoffeeGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "category": "leaf",
  "relativeDiameter": 0.96353,
  "handleDegrees": 8.0
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/rendering/assets.py /path/to/private-copies --stream dataquilt-coffee | node evaluation/evaluate.mjs dataquilt-coffee --artwork-stdin --example public.png
python evaluation/rendering/assets.py /path/to/private-copies --stream dataquilt-coffee | node evaluation/evaluate.mjs dataquilt-coffee --artwork-stdin --reference target.png --index 0
~~~
