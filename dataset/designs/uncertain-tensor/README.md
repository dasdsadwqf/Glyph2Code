# uncertain-tensor

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/uncertain-tensor/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `uncertain-tensor` · **Catalog anchor** `390e08a0905a-p007-61a75dbfa6:1`

Towards Glyphs for Uncertain Symmetric Second-Order Tensors, p. 7, Fig. 6

**Drawing source**  [UncertainTensorGlyph.vue](UncertainTensorGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "axes": [
    1,
    0.8,
    0.5
  ],
  "zVariance": 0.2
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs uncertain-tensor --example public.png
node evaluation/evaluate.mjs uncertain-tensor --reference target.png --index 0
~~~
