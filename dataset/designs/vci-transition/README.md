# vci-transition

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/vci-transition/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `vci-transition` · **Catalog anchor** `7dbbc70f8848-p007-6c14cae6c1:1`

Voronoi Cell Interface-Based Parameter Sensitivity Analysis for Labeled Samples, p. 7, Fig. 10

**Drawing source**  [VciTransitionGlyph.vue](VciTransitionGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs vci-transition --example public.png
node evaluation/evaluate.mjs vci-transition --reference target.png --index 0
~~~
