# diffusion-variation

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `diffusion-variation` · **Catalog anchor** `f3e1890d37a9-p006-81b176cc82:8`

Overview + Detail Visualization for Ensembles of Diffusion Tensors, p. 6, Fig. 5, panel b

**Drawing source**  [DiffusionVariationGlyph.vue](../../glyphs/diffusion-variation/DiffusionVariationGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py diffusion-variation --example public.png
python evaluation/evaluate.py diffusion-variation --reference target.png --index 0
~~~
