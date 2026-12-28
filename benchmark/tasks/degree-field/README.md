# degree-field

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `degree-field` · **Anchor** `a86a32e767d8-p006-8460d99937:1`

An Analysis of Automated Visual Analysis Classification: Interactive Visualization Task Inference of Cancer Genomics Domain Experts, p. 6, Fig. 4

**Drawing source**  [DegreeGlyph.vue](../../../dataset/glyphs/degree/DegreeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "field": "math"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py degree-field --example public.png
python evaluation/evaluate.py degree-field --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/degree-field.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
