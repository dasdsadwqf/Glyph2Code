# hypnos

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `hypnos` · **Anchor** `4742efa5c9df-p006-29058fb5a0:1`

HYPNOS: Interactive Data Lineage Tracing for Data Transformation Scripts, p. 6, Fig. 3, panel b

**Drawing source**  [HypnosGlyph.vue](../../../dataset/glyphs/hypnos/HypnosGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "removedColumn": 1,
  "columnOrder": "abc",
  "rowRetained": [
    true,
    true,
    false
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py hypnos --example public.png
python evaluation/evaluate.py hypnos --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/hypnos.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
