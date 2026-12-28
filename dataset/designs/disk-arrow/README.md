# disk-arrow

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/disk-arrow/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `disk-arrow` · **Catalog anchor** `71c6546287f1-p002-014d10fb13:2`

Perception-Aware Uncertainty Glyphs in the 3D Vector Fields, p. 2, Fig. 1

**Drawing source**  [DiskArrowGlyph.vue](DiskArrowGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs disk-arrow --example public.png
node evaluation/evaluate.mjs disk-arrow --reference target.png --index 0
~~~
