# home-tensor

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `home-tensor` · **Catalog anchor** `57355af4fbf9-p001-680216ec1e:1`

A Maximum Enhancing Higher-Order Tensor Glyph, p. 1, Fig. 1, panel a，第 1 列

**Drawing source**  [HomeTensorGlyph.vue](../../glyphs/home-tensor/HomeTensorGlyph.vue)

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
python evaluation/evaluate.py home-tensor --example public.png
python evaluation/evaluate.py home-tensor --reference target.png --index 0
~~~
