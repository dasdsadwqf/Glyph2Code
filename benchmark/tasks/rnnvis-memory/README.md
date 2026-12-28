# rnnvis-memory

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `rnnvis-memory` · **Anchor** `a46cdc7b1548-p009-447532f7e0:7`

Understanding Hidden Memories of Recurrent Neural Networks, p. 9, Fig. 10

**Drawing source**  [RnnVisGlyph.vue](../../../dataset/glyphs/rnn-vis/RnnVisGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "units": [
    -0.660004,
    -0.630005,
    -0.630005,
    -0.580002,
    -0.550003,
    -0.089996,
    -0.550003,
    -0.509995,
    -0.259995,
    -0.529999,
    -0.498032,
    -0.520004,
    -0.509995,
    -0.619995,
    -0.5,
    -0.360001,
    0.210007
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py rnnvis-memory --example public.png
python evaluation/evaluate.py rnnvis-memory --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/rnnvis-memory.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
