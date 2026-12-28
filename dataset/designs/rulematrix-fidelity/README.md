# rulematrix-fidelity

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `rulematrix-fidelity` · **Catalog anchor** `b8202879fc82-p007-5db22b4491:1`

RuleMatrix: Visualizing and Understanding Classifiers with Rules, p. 7, Fig. 5

**Drawing source**  [RuleMatrixFidelityGlyph.vue](../../glyphs/rule-matrix-fidelity/RuleMatrixFidelityGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "reading": {
    "kind": "ratio",
    "value": 0.9909893651416102
  }
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py rulematrix-fidelity --example public.png
python evaluation/evaluate.py rulematrix-fidelity --reference target.png --index 0
~~~
