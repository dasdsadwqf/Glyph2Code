# temporal-bar

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `temporal-bar` · **Anchor** `fb7d2d132085-p003-015c67a2f5:3`

Evaluation of alternative glyph designs for time series data in a small multiple setting, p. 3, Fig. 表 1

**Drawing source**  [TemporalGlyph.vue](../../../dataset/glyphs/temporal/TemporalGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"samples":[{"time":0.0208,"value":2.632},{"time":0.0625,"value":2.632},{"time":0.1042,"value":15.264},{"time":0.1458,"value":2.632},{"time":0.1875,"value":25.264},{"time":0.2292,"value":15.264},{"time":0.2708,"value":5.264},{"time":0.3125,"value":-4.736},{"time":0.3542,"value":-4.736},{"time":0.3958,"value":-4.736},{"time":0.4375,"value":-4.736},{"time":0.4792,"value":27.896},{"time":0.5208,"value":7.896},{"time":0.5625,"value":7.896},{"time":0.6042,"value":12.632},{"time":0.6458,"value":10.528},{"time":0.6875,"value":27.896},{"time":0.7292,"value":15.264},{"time":0.7708,"value":15.264},{"time":0.8125,"value":25.264},{"time":0.8542,"value":20.528},{"time":0.8958,"value":15.264},{"time":0.9375,"value":25.264},{"time":0.9792,"value":12.632}]}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py temporal-bar --example public.png
python evaluation/evaluate.py temporal-bar --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/temporal-bar.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
