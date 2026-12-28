# weather-brush

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `weather-brush` · **Anchor** `1d286c6228c9-p007-adaeae3e4e:1`

Attribute preserving dataset simplification, p. 7, Fig. 4

**Drawing source**  [WeatherBrushGlyph.vue](../../../dataset/glyphs/weather-brush/WeatherBrushGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.58,
    0.55,
    0.6,
    0.45
  ],
  "seed": 2081,
  "empty": false
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py weather-brush --example public.png
python evaluation/evaluate.py weather-brush --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/weather-brush.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
