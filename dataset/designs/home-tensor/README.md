# home-tensor

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/home-tensor/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `home-tensor` · **Catalog anchor** `57355af4fbf9-p001-680216ec1e:1`

A Maximum Enhancing Higher-Order Tensor Glyph, p. 1, Fig. 1, panel a, column 1

**Drawing source**  [HomeTensorGlyph.vue](HomeTensorGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "spread": [
    -28.174404601985955,
    -24.04860273823712
  ],
  "representation": "polar"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs home-tensor --example public.png
node evaluation/evaluate.mjs home-tensor --reference target.png --index 0
~~~
