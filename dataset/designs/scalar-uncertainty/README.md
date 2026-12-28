# scalar-uncertainty

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/scalar-uncertainty/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `scalar-uncertainty` · **Catalog anchor** `b294a3415f3c-p003-5a2337102e:1`

Uni- and Multi-modal Uncertainty Visualization in 2D Scalar Field Ensembles, p. 3, Fig. 2

**Drawing source**  [ScalarUncertaintyGlyph.vue](ScalarUncertaintyGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "meanHundredths": 75,
  "stdHundredths": 0
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs scalar-uncertainty --example public.png
node evaluation/evaluate.mjs scalar-uncertainty --reference target.png --index 0
~~~
