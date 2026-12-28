# hedgehog-arrow

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `hedgehog-arrow` · **Anchor** `ba7a3abd9f91-p002-408b5dbfcc:1`

Vector Field Analysis and Visualization through Variational Clustering, p. 2, Fig. 2, panel a

**Drawing source**  [WindGlyph.vue](../../../dataset/glyphs/wind/WindGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "bearing": 178.011,
  "magnitude": 45.4781
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py hedgehog-arrow --example public.png
python evaluation/evaluate.py hedgehog-arrow --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/hedgehog-arrow.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
