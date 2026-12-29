# tensor-ellipsoid

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tensor-ellipsoid/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `tensor-ellipsoid` · **Catalog anchor** `6fa79f5d4fde-p002-e17656f384:97`

An Evaluation of Glyph Perception for Real Symmetric Traceless Tensor Properties, p. 2, Fig. 2, panel c, B-T group, S level ++, b level −

**Drawing source**  [TensorGlyph.vue](../_shared/tensor/TensorGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "uniaxiality": 1.0,
  "biaxiality": 0.16666666666666666,
  "orientation": "B-T"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tensor-ellipsoid --example public.png
node evaluation/evaluate.mjs tensor-ellipsoid --reference target.png --index 0
~~~
