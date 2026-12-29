# algebraic-tensor

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/algebraic-tensor/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `algebraic-tensor` · **Catalog anchor** `a650bc9591f9-p005-d32d85628a:2`

An Algebraic Process for Visualization Design, p. 5, Fig. 4

**Drawing source**  [AlgebraicTensorGlyph.vue](AlgebraicTensorGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "record": {
    "id": "new-spectral-record-2",
    "eigenvalues": [
      2,
      1,
      1
    ],
    "orientation": [
      0,
      0,
      0
    ]
  },
  "context": {
    "parameters": {
      "shape": "superquadric",
      "operation": "tensor-scale",
      "axisScale": [
        0.5,
        1,
        1
      ]
    }
  }
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs algebraic-tensor --example public.png
node evaluation/evaluate.mjs algebraic-tensor --reference target.png --index 0
~~~
