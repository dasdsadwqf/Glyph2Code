# symmetric-reynolds

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `symmetric-reynolds` · **Anchor** `e1a9ebb01b47-p004-42643f4653:22`

Superquadric Glyphs for Symmetric Second-Order Tensors, p. 4, Fig. 2, panel b，第 1 行第 1 列

**Drawing source**  [SymmetricTensorGlyph.vue](../../../dataset/glyphs/symmetric-tensor/SymmetricTensorGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "lambda1": 0.84,
  "lambda2": -0.36
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py symmetric-reynolds --example public.png
python evaluation/evaluate.py symmetric-reynolds --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/symmetric-reynolds.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
