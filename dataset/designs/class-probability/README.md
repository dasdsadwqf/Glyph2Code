# class-probability

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/class-probability/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `class-probability` · **Catalog anchor** `dc74b093b4e8-p006-3bc28027d8:1`

Explaining Vulnerabilities to Adversarial Machine Learning through Visual Analytics, p. 6, Fig. 6

**Drawing source**  [ClassProbabilityGlyph.vue](ClassProbabilityGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "predictedClass": "positive",
  "span": 36.666748046875
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs class-probability --example public.png
node evaluation/evaluate.mjs class-probability --reference target.png --index 0
~~~
