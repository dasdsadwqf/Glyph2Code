# tensor-normal

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tensor-normal/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `tensor-normal` · **Catalog anchor** `e1c529990aab-p001-b4ee977676:1`

Visualizing Tensor Normal Distributions at Multiple Levels of Detail, p. 1, Fig. 1

**Drawing source**  [TensorNormalGlyph.vue](TensorNormalGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "axes": [
    1,
    0.9006964552581632,
    0.6
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tensor-normal --example public.png
node evaluation/evaluate.mjs tensor-normal --reference target.png --index 0
~~~
