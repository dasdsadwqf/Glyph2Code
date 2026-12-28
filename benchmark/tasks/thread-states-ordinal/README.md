# thread-states-ordinal

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `thread-states-ordinal` · **Anchor** `f9666f92ad09-p004-2133f6ddd5:25`

ThreadStates: State-based Visual Analysis of Disease Progression, p. 4, Fig. 5, panel c

**Drawing source**  [source-guides.js](../../../dataset/glyphs/thread-states-histogram/source-guides.js) · [ThreadStatesGlyph.vue](../../../dataset/glyphs/thread-states-histogram/ThreadStatesGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "amount": 76.70593,
  "weights": [
    0.02259628,
    0.02260586,
    0.95479786
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py thread-states-ordinal --example public.png
python evaluation/evaluate.py thread-states-ordinal --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/thread-states-ordinal.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
