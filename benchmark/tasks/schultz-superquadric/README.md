# schultz-superquadric

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `schultz-superquadric` · **Anchor** `e1a9ebb01b47-p007-4a6184388c:8`

Superquadric Glyphs for Symmetric Second-Order Tensors, p. 7, Fig. 7, panel b

**Drawing source**  [SchultzTensorGlyph.vue](../../../dataset/glyphs/schultz-tensor/SchultzTensorGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "eigenvalues": [
    1,
    0.14593010033764323,
    -0.14384361949741156
  ],
  "method": "halo",
  "offset": 0.03808599754971519
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py schultz-superquadric --example public.png
python evaluation/evaluate.py schultz-superquadric --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/schultz-superquadric.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
