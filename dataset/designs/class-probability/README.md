# class-probability

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `class-probability` · **Catalog anchor** `dc74b093b4e8-p006-3bc28027d8:1`

Explaining Vulnerabilities to Adversarial Machine Learning through Visual Analytics, p. 6, Fig. 6

**Drawing source**  [ClassProbabilityGlyph.vue](../../glyphs/class-probability/ClassProbabilityGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "predictedClass": "positive",
  "span": 36.666748046875
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py class-probability --example public.png
python evaluation/evaluate.py class-probability --reference target.png --index 0
~~~
