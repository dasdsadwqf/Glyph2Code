# rulematrix-fidelity

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `rulematrix-fidelity` · **Anchor** `b8202879fc82-p007-5db22b4491:1`

RuleMatrix: Visualizing and Understanding Classifiers with Rules, p. 7, Fig. 5

**Drawing source**  [RuleMatrixFidelityGlyph.vue](../../../dataset/glyphs/rule-matrix-fidelity/RuleMatrixFidelityGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "reading": {
    "kind": "ratio",
    "value": 0.9909893651416102
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py rulematrix-fidelity --example public.png
python evaluation/evaluate.py rulematrix-fidelity --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/rulematrix-fidelity.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
