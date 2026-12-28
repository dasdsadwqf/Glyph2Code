# quality-star

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/quality-star/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `quality-star` · **Catalog anchor** `75fee6a26451-p006-7db1b5f5b8:1`

Exploratory Visualization of Multivariate Data with Variable Quality, p. 6, Fig. 10

**Drawing source**  [QualityStarGlyph.vue](QualityStarGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "visibleLengths": [
    0.5492560847101766,
    0.5195460003930253,
    0.38859752818874865,
    0.9019033887416089
  ],
  "visibleQualities": [
    0.7916666666666666,
    0.625
  ],
  "recordQuality": 0.9504950495049505
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs quality-star --example public.png
node evaluation/evaluate.mjs quality-star --reference target.png --index 0
~~~
