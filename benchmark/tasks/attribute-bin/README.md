# attribute-bin

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `attribute-bin` · **Anchor** `270d37f5aacb-p005-2f86f4dfd8:2`

Visual-interactive Exploration of Interesting Multivariate Relations in Mixed Research Data Sets, p. 5, Fig. 2

**Drawing source**  [BinAttributeGlyph.vue](../../../dataset/glyphs/bin-attribute/BinAttributeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.010891,
    0.08335,
    0.273636,
    0.660075,
    1,
    0.885427,
    0.593803,
    0.000236
  ],
  "selected": 2,
  "range": [
    -31.1,
    -24.6
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py attribute-bin --example public.png
python evaluation/evaluate.py attribute-bin --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/attribute-bin.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
