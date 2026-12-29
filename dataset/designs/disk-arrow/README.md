# disk-arrow

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/disk-arrow/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `disk-arrow` · **Catalog anchor** `71c6546287f1-p002-014d10fb13:2`

Perception-Aware Uncertainty Glyphs in the 3D Vector Fields, p. 2, Fig. 1

**Drawing source**  [DiskArrowGlyph.vue](DiskArrowGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "vectors": [
    [
      0,
      95,
      17
    ],
    [
      48,
      132,
      29
    ],
    [
      -48,
      177,
      30
    ]
  ],
  "options": {
    "metric": "AAD",
    "directionMean": "unit-vector",
    "zeroDirection": "ignore",
    "magnitudeScale": 1,
    "dispersionScale": 1,
    "diskScale": 70,
    "diskMapping": "radius",
    "minDiskRadius": 4,
    "minHeadLength": 8
  }
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs disk-arrow --example public.png
node evaluation/evaluate.mjs disk-arrow --reference target.png --index 0
~~~
