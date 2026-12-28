# temporal-line

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `temporal-line` · **Anchor** `fb7d2d132085-p003-015c67a2f5:2`

Evaluation of alternative glyph designs for time series data in a small multiple setting, p. 3, Fig. 表 1, panel Line Glyph 行

**Drawing source**  [TemporalGlyph.vue](../../../dataset/glyphs/temporal/TemporalGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "samples": [
    {
      "time": 0,
      "value": 2
    },
    {
      "time": 0.2,
      "value": 16
    },
    {
      "time": 0.5,
      "value": -5
    },
    {
      "time": 0.68,
      "value": 24
    },
    {
      "time": 1,
      "value": 12
    }
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py temporal-line --example public.png
python evaluation/evaluate.py temporal-line --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/temporal-line.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
