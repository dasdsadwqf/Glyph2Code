# molecular-motion-reliability

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `molecular-motion-reliability` · **Anchor** `bacac611b438-p009-b8f2e8e006:2`

Automated Illustration of Molecular Flexibility, p. 9, Fig. 6, panel right

**Drawing source**  [ScoredMolecularMotionReliabilityGlyph.vue](../../../dataset/glyphs/molecular-motion-reliability/ScoredMolecularMotionReliabilityGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "mode": "display",
    "ribbon": [
      [
        149,
        109
      ],
      [
        177,
        281
      ],
      [
        153,
        432
      ]
    ],
    "direction": "forward",
    "span": 0.81,
    "fitBars": "compact",
    "stripes": "dense"
  },
  "context": {}
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py molecular-motion-reliability --example public.png
python evaluation/evaluate.py molecular-motion-reliability --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/molecular-motion-reliability.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
