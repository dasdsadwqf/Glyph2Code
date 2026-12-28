# thread-states-ordinal

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `thread-states-ordinal` · **Catalog anchor** `f9666f92ad09-p004-2133f6ddd5:25`

ThreadStates: State-based Visual Analysis of Disease Progression, p. 4, Fig. 5, panel c

**Drawing source**  [source-guides.js](../_shared/thread-states-histogram/source-guides.js) · [ThreadStatesGlyph.vue](../_shared/thread-states-histogram/ThreadStatesGlyph.vue)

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs thread-states-ordinal --example public.png
node evaluation/evaluate.mjs thread-states-ordinal --reference target.png --index 0
~~~
