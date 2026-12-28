# rhythm-pie

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `rhythm-pie` · **Catalog anchor** `d29387e09875-p005-bd9cb9360b:4`

MAICO: A Visualization Design Study on AI-Assisted Music Composition, p. 5, Fig. 3

**Drawing source**  [RhythmPieGlyph.vue](RhythmPieGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "quarterCount": 18,
  "halfCount": 6,
  "totalSteps": 128
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs rhythm-pie --example public.png
node evaluation/evaluate.mjs rhythm-pie --reference target.png --index 0
~~~
