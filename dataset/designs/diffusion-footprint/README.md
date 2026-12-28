# diffusion-footprint

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/diffusion-footprint/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `diffusion-footprint` · **Catalog anchor** `f3e1890d37a9-p006-41cd813faf:1`

Overview + Detail Visualization for Ensembles of Diffusion Tensors, p. 6, Fig. 6, panel a

**Drawing source**  [TensorFootprintGlyph.vue](TensorFootprintGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs diffusion-footprint --example public.png
node evaluation/evaluate.mjs diffusion-footprint --reference target.png --index 0
~~~
