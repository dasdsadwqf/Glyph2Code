# capacity-distortion

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `capacity-distortion` · **Anchor** `dc2a125c79a1-p011-f779d43265:1`

Interpreting High-Dimensional Projections With Capacity, p. 11, Fig. 8

**Drawing source**  [CapacityDistortionGlyph.vue](../../../dataset/glyphs/capacity-distortion/CapacityDistortionGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "counts": [
      [
        24,
        0,
        40
      ],
      [
        35,
        16,
        30
      ],
      [
        0,
        0,
        49
      ]
    ],
    "id": "capacity-figure8-table"
  },
  "context": {
    "parameters": {
      "scale": 10
    }
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py capacity-distortion --example public.png
python evaluation/evaluate.py capacity-distortion --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/capacity-distortion.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
