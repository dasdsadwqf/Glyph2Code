# viscas-location

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/viscas-location/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `viscas-location` · **Catalog anchor** `a195cfb7c98b-p010-61630c3b64:1`

Visual Cascade Analytics of Large-Scale Spatiotemporal Data, p. 10, Fig. 8

**Drawing source**  [VisCasLocationGlyph.vue](VisCasLocationGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "counts": [
    398,
    369,
    276,
    277,
    175,
    63,
    61,
    41,
    37,
    90,
    256,
    204
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs viscas-location --example public.png
node evaluation/evaluate.mjs viscas-location --reference target.png --index 0
~~~
