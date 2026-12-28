# disk-arrow

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `disk-arrow` · **Anchor** `71c6546287f1-p002-014d10fb13:2`

Perception-Aware Uncertainty Glyphs in the 3D Vector Fields, p. 2, Fig. 1

**Drawing source**  [DiskArrowGlyph.vue](../../../dataset/glyphs/disk-arrow/DiskArrowGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py disk-arrow --example public.png
python evaluation/evaluate.py disk-arrow --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/disk-arrow.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
