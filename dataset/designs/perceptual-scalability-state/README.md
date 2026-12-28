# perceptual-scalability-state

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/perceptual-scalability-state/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `perceptual-scalability-state` · **Catalog anchor** `a092e460ccf3-p003-f049cb8a37:1`

The Perceptual Scalability of Visualization, p. 3, Fig. 6, panel bars-3x3

**Drawing source**  [PerceptualScalabilityStateGlyph.vue](PerceptualScalabilityStateGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "levels": [
    15,
    9,
    8,
    0,
    0,
    3,
    3,
    2,
    3
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs perceptual-scalability-state --example public.png
node evaluation/evaluate.mjs perceptual-scalability-state --reference target.png --index 0
~~~
