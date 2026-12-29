# strain-tensor

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/strain-tensor/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `strain-tensor` · **Catalog anchor** `17ab098ab020-p004-a2fdb0b6b8:2`

Tensor field visualisation using adaptive filtering of noise fields combined with glyph rendering, p. 4, Fig. 5

**Drawing source**  [StrainTensorGlyph.vue](StrainTensorGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "display": {
    "axes": [
      [
        0.0,
        11.79710910496631
      ],
      [
        101.77223072394969,
        -160.63032546322924
      ],
      [
        19.097035823387017,
        8.572871453760454
      ]
    ],
    "signs": [
      -1,
      1,
      -1
    ]
  }
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs strain-tensor --example public.png
node evaluation/evaluate.mjs strain-tensor --reference target.png --index 0
~~~
