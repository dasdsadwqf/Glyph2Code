# dataquilt-texture-ring

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

This example uses source artwork. [Restore it locally](../../../PROTOCOL.md#local-artwork) with your own document.

**Design** `dataquilt-texture-ring` · **Catalog anchor** `bac1fe61d714-p008-cc865b9afd:10`

DataQuilt: Extracting Visual Elements from Images to Craft Pictorial Visualizations, p. 8, Fig. 10, panel middle

**Drawing source**  [DataQuiltTextureRingGlyph.vue](../../glyphs/data-quilt-texture-ring/DataQuiltTextureRingGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "category": "apple",
  "sizeRatio": 0.24709
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py dataquilt-texture-ring --papers /path/to/private-copies --example public.png
python evaluation/evaluate.py dataquilt-texture-ring --papers /path/to/private-copies --reference target.png --index 0
~~~
