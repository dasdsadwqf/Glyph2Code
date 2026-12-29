# class-probability

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/class-probability/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `class-probability` · **Catalog anchor** `dc74b093b4e8-p006-3bc28027d8:1`

Explaining Vulnerabilities to Adversarial Machine Learning through Visual Analytics, p. 6, Fig. 6

**Drawing source**  [ClassProbabilityGlyph.vue](ClassProbabilityGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "predictedClass": "positive",
  "span": 36.666748046875
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs class-probability --example public.png
node evaluation/evaluate.mjs class-probability --reference target.png --index 0
~~~
