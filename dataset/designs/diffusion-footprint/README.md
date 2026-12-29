# diffusion-footprint

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/diffusion-footprint/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `diffusion-footprint` · **Catalog anchor** `f3e1890d37a9-p006-41cd813faf:1`

Overview + Detail Visualization for Ensembles of Diffusion Tensors, p. 6, Fig. 6, panel a

**Drawing source**  [TensorFootprintGlyph.vue](TensorFootprintGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "axes": [
    82.5651,
    12.8638
  ],
  "corner": 0.7653,
  "rotation": -90.0
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs diffusion-footprint --example public.png
node evaluation/evaluate.mjs diffusion-footprint --reference target.png --index 0
~~~
