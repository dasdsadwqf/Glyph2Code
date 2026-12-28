# home-tensor

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/home-tensor/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `home-tensor` · **Catalog anchor** `57355af4fbf9-p001-680216ec1e:1`

A Maximum Enhancing Higher-Order Tensor Glyph, p. 1, Fig. 1, panel a，第 1 列

**Drawing source**  [HomeTensorGlyph.vue](HomeTensorGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "spread": [
    -28.174404601985955,
    -24.04860273823712
  ],
  "representation": "polar"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs home-tensor --example public.png
node evaluation/evaluate.mjs home-tensor --reference target.png --index 0
~~~
