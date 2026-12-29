# tensor-ensemble

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tensor-ensemble/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `tensor-ensemble` · **Catalog anchor** `f3e1890d37a9-p004-85c250381f:1`

Overview + Detail Visualization for Ensembles of Diffusion Tensors, p. 4, Fig. 4, panel a

**Drawing source**  [TensorEnsembleGlyph.vue](TensorEnsembleGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "tensors": [
    [
      0.424952270662415,
      0.424952270662415,
      0.15009545867517007,
      -0.27485681198724493,
      0.0,
      0.0
    ],
    [
      0.424952270662415,
      0.424952270662415,
      0.15009545867517007,
      0.27485681198724493,
      0.0,
      0.0
    ]
  ],
  "variationThreshold": null
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tensor-ensemble --example public.png
node evaluation/evaluate.mjs tensor-ensemble --reference target.png --index 0
~~~
