# viscas-location

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `viscas-location` · **Anchor** `a195cfb7c98b-p010-61630c3b64:1`

Visual Cascade Analytics of Large-Scale Spatiotemporal Data, p. 10, Fig. 8

**Drawing source**  [VisCasLocationGlyph.vue](../../../dataset/glyphs/vis-cas-location/VisCasLocationGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "counts": [
    398,
    369,
    276,
    277,
    175,
    63,
    61,
    41,
    37,
    90,
    256,
    204
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py viscas-location --example public.png
python evaluation/evaluate.py viscas-location --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/viscas-location.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
