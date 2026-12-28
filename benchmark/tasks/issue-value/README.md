# issue-value

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `issue-value` · **Anchor** `0e6de90f141e-p002-b91419c511:1`

Visualization Support for Multi-criteria Decision Making in Software Issue Propagation, p. 2, Fig. 3, panel 左侧主卡片

**Drawing source**  [IssueValueGlyph.vue](../../../dataset/glyphs/issue-value/IssueValueGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "state": "weight",
  "weight": -0.5304937380770871,
  "criterion": "example"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py issue-value --example public.png
python evaluation/evaluate.py issue-value --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/issue-value.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
