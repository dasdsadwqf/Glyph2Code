# seq-dynamics-split

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `seq-dynamics-split` · **Anchor** `42e1c9c7ff93-p006-c923c26311:2`

SeqDynamics: Visual Analytics for Evaluating Online Problem-solving Dynamics, p. 6, Fig. 4, panel b

**Drawing source**  [SeqDynamicsGlyph.vue](../../../dataset/glyphs/seq-dynamics/SeqDynamicsGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "submissions": 3.0044444,
  "solved": 1.500625,
  "hardShare": 0.11667,
  "delay": 0.16944,
  "activity": 0.28611,
  "variety": 7
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py seq-dynamics-split --example public.png
python evaluation/evaluate.py seq-dynamics-split --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/seq-dynamics-split.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
