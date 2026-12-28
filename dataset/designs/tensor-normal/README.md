# tensor-normal

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tensor-normal` · **Catalog anchor** `e1c529990aab-p001-b4ee977676:1`

Visualizing Tensor Normal Distributions at Multiple Levels of Detail, p. 1, Fig. 1

**Drawing source**  [TensorNormalGlyph.vue](TensorNormalGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "axes": [
    1,
    0.9006964552581632,
    0.6
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tensor-normal --example public.png
node evaluation/evaluate.mjs tensor-normal --reference target.png --index 0
~~~
