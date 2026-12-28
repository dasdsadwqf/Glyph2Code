# molecular-motion-reliability

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `molecular-motion-reliability` · **Catalog anchor** `bacac611b438-p009-b8f2e8e006:2`

Automated Illustration of Molecular Flexibility, p. 9, Fig. 6, panel right

**Drawing source**  [ScoredMolecularMotionReliabilityGlyph.vue](../../glyphs/molecular-motion-reliability/ScoredMolecularMotionReliabilityGlyph.vue)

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py molecular-motion-reliability --example public.png
python evaluation/evaluate.py molecular-motion-reliability --reference target.png --index 0
~~~
