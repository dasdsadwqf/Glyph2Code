# degree-field

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/degree-field/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `degree-field` · **Catalog anchor** `a86a32e767d8-p006-8460d99937:1`

An Analysis of Automated Visual Analysis Classification: Interactive Visualization Task Inference of Cancer Genomics Domain Experts, p. 6, Fig. 4

**Drawing source**  [DegreeGlyph.vue](DegreeGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "field": "math"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs degree-field --example public.png
node evaluation/evaluate.mjs degree-field --reference target.png --index 0
~~~
