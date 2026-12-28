# class-probability

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `class-probability` · **Anchor** `dc74b093b4e8-p006-3bc28027d8:1`

Explaining Vulnerabilities to Adversarial Machine Learning through Visual Analytics, p. 6, Fig. 6

**Drawing source**  [ClassProbabilityGlyph.vue](../../../dataset/glyphs/class-probability/ClassProbabilityGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "predictedClass": "positive",
  "span": 36.666748046875
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py class-probability --example public.png
python evaluation/evaluate.py class-probability --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/class-probability.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
