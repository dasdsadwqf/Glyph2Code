# diffusion-variation

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/diffusion-variation/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `diffusion-variation` · **Catalog anchor** `f3e1890d37a9-p006-81b176cc82:8`

Overview + Detail Visualization for Ensembles of Diffusion Tensors, p. 6, Fig. 5, panel b

**Drawing source**  [DiffusionVariationGlyph.vue](DiffusionVariationGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs diffusion-variation --example public.png
node evaluation/evaluate.mjs diffusion-variation --reference target.png --index 0
~~~
