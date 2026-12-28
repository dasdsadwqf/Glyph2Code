# ensemble-modes

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ensemble-modes` · **Anchor** `d04ebbd13cb5-p002-2a903a32fc:1`

Comparative visual analysis of vector field ensembles, p. 2, Fig. 1

**Drawing source**  [EnsembleModesGlyph.vue](../../../dataset/glyphs/ensemble-modes/EnsembleModesGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "components": [
    {
      "meanDegrees": 105.96423666542414,
      "weight": 1.0,
      "circularStdDegrees": 13.969450681281083
    },
    {
      "meanDegrees": 45.086791123048556,
      "weight": 0.49938650667345796,
      "circularStdDegrees": 15.258278861496448
    }
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py ensemble-modes --example public.png
python evaluation/evaluate.py ensemble-modes --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/ensemble-modes.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
