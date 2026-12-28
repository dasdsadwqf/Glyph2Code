# nlc-comparison

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/nlc-comparison/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `nlc-comparison` · **Catalog anchor** `7e83955a46d9-p003-6fb2d028ef:1`

Superellipsoid-based, Real Symmetric Traceless Tensor Glyphs Motivated by Nematic Liquid Crystal Alignment Visualization, p. 3, Fig. 3

**Drawing source**  [NlcComparisonGlyph.vue](NlcComparisonGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs nlc-comparison --example public.png
node evaluation/evaluate.mjs nlc-comparison --reference target.png --index 0
~~~
