# linear-segment

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/linear-segment/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `linear-segment` · **Catalog anchor** `840765ba24bc-p006-42ed697daf:1`

Visual Analysis of Class Separations With Locally Linear Segments, p. 6, Fig. 4

**Drawing source**  [LinearSegmentGlyph.vue](LinearSegmentGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "coverage": 1.0,
  "seeds": 0.841405,
  "seedClass": 0,
  "accuracy": 0.896333,
  "classWeights": [
    0.496528,
    0.267361,
    0.20625,
    0.029861
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs linear-segment --example public.png
node evaluation/evaluate.mjs linear-segment --reference target.png --index 0
~~~
