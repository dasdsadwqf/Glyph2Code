# diffusion-variation

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/diffusion-variation/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `diffusion-variation` · **Catalog anchor** `f3e1890d37a9-p006-81b176cc82:8`

Overview + Detail Visualization for Ensembles of Diffusion Tensors, p. 6, Fig. 5, panel b

**Drawing source**  [DiffusionVariationGlyph.vue](DiffusionVariationGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "texture": {
    "mode": "noise",
    "period": 26.5989,
    "dark": {
      "coverage": 0.09699,
      "contrast": 114.5356
    },
    "light": {
      "coverage": 0.00021,
      "contrast": 39.0
    },
    "seed": 2488
  }
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs diffusion-variation --example public.png
node evaluation/evaluate.mjs diffusion-variation --reference target.png --index 0
~~~
