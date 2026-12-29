# nlc-comparison

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/nlc-comparison/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `nlc-comparison` · **Catalog anchor** `7e83955a46d9-p003-6fb2d028ef:1`

Superellipsoid-based, Real Symmetric Traceless Tensor Glyphs Motivated by Nematic Liquid Crystal Alignment Visualization, p. 3, Fig. 3

**Drawing source**  [NlcComparisonGlyph.vue](NlcComparisonGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "shape": "cylinder",
  "axes": [
    0.16,
    0.4,
    0.92
  ],
  "basis": [
    [
      1,
      0,
      0
    ],
    [
      0,
      1,
      0
    ],
    [
      0,
      0,
      1
    ]
  ],
  "alpha": 1,
  "beta": 1,
  "empty": false
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs nlc-comparison --example public.png
node evaluation/evaluate.mjs nlc-comparison --reference target.png --index 0
~~~
