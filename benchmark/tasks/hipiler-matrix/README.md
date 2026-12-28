# hipiler-matrix

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `hipiler-matrix` · **Anchor** `cd9c48fa94fb-p003-2dd913230d:2`

HiPiler: Visual Exploration of Large Genome Interaction Matrices with Interactive Small Multiples, p. 3, Fig. 4

**Drawing source**  [HiPilerMatrixGlyph.vue](../../../dataset/glyphs/hi-piler-matrix/HiPilerMatrixGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "cuts": [
    2,
    3,
    8,
    11
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py hipiler-matrix --example public.png
python evaluation/evaluate.py hipiler-matrix --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/hipiler-matrix.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
