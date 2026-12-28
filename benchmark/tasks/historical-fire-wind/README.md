# historical-fire-wind

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `historical-fire-wind` · **Anchor** `c182e476bb7e-p004-a1a9cd93d6:1`

An Interactive System for Exploring Historical Fire Data, p. 4, Fig. 4

**Drawing source**  [HistoricalFireGlyph.vue](../../../dataset/glyphs/historical-fire/HistoricalFireGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "bearing": 175.0,
  "length": 28.5
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py historical-fire-wind --example public.png
python evaluation/evaluate.py historical-fire-wind --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/historical-fire-wind.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
