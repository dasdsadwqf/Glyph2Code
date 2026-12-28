# tactic-trapezoid

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tactic-trapezoid` · **Anchor** `f7e5f1a3bffe-p005-16b047bcc7:1`

TacticFlow: Visual Analytics of Ever-Changing Tactics in Racket Sports, p. 5, Fig. 6, panel A

**Drawing source**  [TacticFlowGlyph.vue](../../../dataset/glyphs/tactic-flow/TacticFlowGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "before": 0.784,
  "after": 0.468
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tactic-trapezoid --example public.png
python evaluation/evaluate.py tactic-trapezoid --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/tactic-trapezoid.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
