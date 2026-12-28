# flow-study-hedgehog

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `flow-study-hedgehog` · **Catalog anchor** `20f20c770325-p004-401cf064ce:1`

A 2D Flow Visualization User Study Using Explicit Flow Synthesis and Implicit Task Design, p. 4, Fig. Table 1

**Drawing source**  [FlowStudyHedgehogGlyph.vue](../../glyphs/flow-study-hedgehog/FlowStudyHedgehogGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "bearing": 0
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py flow-study-hedgehog --example public.png
python evaluation/evaluate.py flow-study-hedgehog --reference target.png --index 0
~~~
