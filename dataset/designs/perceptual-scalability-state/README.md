# perceptual-scalability-state

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `perceptual-scalability-state` · **Catalog anchor** `a092e460ccf3-p003-f049cb8a37:1`

The Perceptual Scalability of Visualization, p. 3, Fig. 6, panel bars-3x3

**Drawing source**  [PerceptualScalabilityStateGlyph.vue](../../glyphs/perceptual-scalability-state/PerceptualScalabilityStateGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "levels": [
    15,
    9,
    8,
    0,
    0,
    3,
    3,
    2,
    3
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py perceptual-scalability-state --example public.png
python evaluation/evaluate.py perceptual-scalability-state --reference target.png --index 0
~~~
