# flow-study-hedgehog

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `flow-study-hedgehog` · **Anchor** `20f20c770325-p004-401cf064ce:1`

A 2D Flow Visualization User Study Using Explicit Flow Synthesis and Implicit Task Design, p. 4, Fig. Table 1

**Drawing source**  [FlowStudyHedgehogGlyph.vue](../../../dataset/glyphs/flow-study-hedgehog/FlowStudyHedgehogGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "bearing": 0
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py flow-study-hedgehog --example public.png
python evaluation/evaluate.py flow-study-hedgehog --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/flow-study-hedgehog.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
