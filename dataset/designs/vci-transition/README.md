# vci-transition

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/vci-transition/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `vci-transition` · **Catalog anchor** `7dbbc70f8848-p007-6c14cae6c1:1`

Voronoi Cell Interface-Based Parameter Sensitivity Analysis for Labeled Samples, p. 7, Fig. 10

**Drawing source**  [VciTransitionGlyph.vue](VciTransitionGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "signedComponents": [
    0.0035245961143553716,
    0.003054422399865042,
    -0.00035375578599346566,
    -0.0020456044045507613
  ],
  "distanceHundredths": 29
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs vci-transition --example public.png
node evaluation/evaluate.mjs vci-transition --reference target.png --index 0
~~~
