# home-tensor

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `home-tensor` · **Catalog anchor** `57355af4fbf9-p001-680216ec1e:1`

A Maximum Enhancing Higher-Order Tensor Glyph, p. 1, Fig. 1, panel a，第 1 列

**Drawing source**  [HomeTensorGlyph.vue](HomeTensorGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "spread": [
    -28.174404601985955,
    -24.04860273823712
  ],
  "representation": "polar"
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs home-tensor --example public.png
node evaluation/evaluate.mjs home-tensor --reference target.png --index 0
~~~
