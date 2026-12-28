# thread-states-numeric

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `thread-states-numeric` · **Anchor** `f9666f92ad09-p004-2133f6ddd5:19`

ThreadStates: State-based Visual Analysis of Disease Progression, p. 4, Fig. 5, panel c，设计迭代矩阵，Feature 1 × A

**Drawing source**  [source-guides.js](../../../dataset/glyphs/thread-states-histogram/source-guides.js) · [ThreadStatesGlyph.vue](../../../dataset/glyphs/thread-states-histogram/ThreadStatesGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "amount": 76.70667,
  "values": [
    0.0,
    0.13612,
    0.37418,
    0.47609,
    0.5103,
    0.578,
    0.61221,
    0.64643,
    0.74834,
    0.78256,
    0.85026,
    0.88448,
    0.91795,
    0.95216,
    0.98638,
    1.15673,
    1.19021,
    1.29212,
    1.63282,
    3.40102,
    4.21706
  ],
  "weights": [
    0.03138706,
    0.03339826,
    0.10019558,
    0.03340783,
    0.03339866,
    0.03339826,
    0.03339866,
    0.13360341,
    0.06679692,
    0.06680649,
    0.06679692,
    0.06680649,
    0.03339866,
    0.03339826,
    0.03339866,
    0.03339826,
    0.03340823,
    0.03339866,
    0.03339826,
    0.03339826,
    0.03340823
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py thread-states-numeric --example public.png
python evaluation/evaluate.py thread-states-numeric --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/thread-states-numeric.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
