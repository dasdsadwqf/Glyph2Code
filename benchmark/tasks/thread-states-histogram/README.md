# thread-states-histogram

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `thread-states-histogram` · **Anchor** `f9666f92ad09-p004-2133f6ddd5:1`

ThreadStates: State-based Visual Analysis of Disease Progression, p. 4, Fig. 5, panel a

**Drawing source**  [source-guides.js](../../../dataset/glyphs/thread-states-histogram/source-guides.js) · [ThreadStatesGlyph.vue](../../../dataset/glyphs/thread-states-histogram/ThreadStatesGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    5.84763,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py thread-states-histogram --example public.png
python evaluation/evaluate.py thread-states-histogram --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/thread-states-histogram.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
