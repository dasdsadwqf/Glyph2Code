# split-vectors

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `split-vectors` · **Anchor** `97f4a7996775-p005-44c9b5a8b2:1`

Validation of SplitVectors Encoding for Quantitative Visualization of Large-Magnitude-Range Vector Fields, p. 5, Fig. 3

**Drawing source**  [SplitVectorsGlyph.vue](../../../dataset/glyphs/split-vectors/SplitVectorsGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "coefficient": 1.2,
  "exponent": 9
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py split-vectors --example public.png
python evaluation/evaluate.py split-vectors --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/split-vectors.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
