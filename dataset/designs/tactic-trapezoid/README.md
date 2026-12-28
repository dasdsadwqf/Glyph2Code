# tactic-trapezoid

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tactic-trapezoid` · **Catalog anchor** `f7e5f1a3bffe-p005-16b047bcc7:1`

TacticFlow: Visual Analytics of Ever-Changing Tactics in Racket Sports, p. 5, Fig. 6, panel A

**Drawing source**  [TacticFlowGlyph.vue](../_shared/tactic-flow/TacticFlowGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "before": 0.784,
  "after": 0.468
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tactic-trapezoid --example public.png
node evaluation/evaluate.mjs tactic-trapezoid --reference target.png --index 0
~~~
