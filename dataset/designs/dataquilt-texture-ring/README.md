# dataquilt-texture-ring

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/dataquilt-texture-ring/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

This example uses source artwork. [Restore it locally](../../../PROTOCOL.md#local-artwork) with your own document.

**Design** `dataquilt-texture-ring` · **Catalog anchor** `bac1fe61d714-p008-cc865b9afd:10`

DataQuilt: Extracting Visual Elements from Images to Craft Pictorial Visualizations, p. 8, Fig. 10, panel middle

**Drawing source**  [DataQuiltTextureRingGlyph.vue](DataQuiltTextureRingGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "category": "apple",
  "sizeRatio": 0.24709
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/rendering/assets.py /path/to/private-copies --stream dataquilt-texture-ring | node evaluation/evaluate.mjs dataquilt-texture-ring --artwork-stdin --example public.png
python evaluation/rendering/assets.py /path/to/private-copies --stream dataquilt-texture-ring | node evaluation/evaluate.mjs dataquilt-texture-ring --artwork-stdin --reference target.png --index 0
~~~
