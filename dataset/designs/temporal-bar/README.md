# temporal-bar

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/temporal-bar/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `temporal-bar` · **Catalog anchor** `fb7d2d132085-p003-015c67a2f5:3`

Evaluation of alternative glyph designs for time series data in a small multiple setting, p. 3, Fig. 表 1

**Drawing source**  [TemporalGlyph.vue](../_shared/temporal/TemporalGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"samples":[{"time":0.0208,"value":2.632},{"time":0.0625,"value":2.632},{"time":0.1042,"value":15.264},{"time":0.1458,"value":2.632},{"time":0.1875,"value":25.264},{"time":0.2292,"value":15.264},{"time":0.2708,"value":5.264},{"time":0.3125,"value":-4.736},{"time":0.3542,"value":-4.736},{"time":0.3958,"value":-4.736},{"time":0.4375,"value":-4.736},{"time":0.4792,"value":27.896},{"time":0.5208,"value":7.896},{"time":0.5625,"value":7.896},{"time":0.6042,"value":12.632},{"time":0.6458,"value":10.528},{"time":0.6875,"value":27.896},{"time":0.7292,"value":15.264},{"time":0.7708,"value":15.264},{"time":0.8125,"value":25.264},{"time":0.8542,"value":20.528},{"time":0.8958,"value":15.264},{"time":0.9375,"value":25.264},{"time":0.9792,"value":12.632}]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs temporal-bar --example public.png
node evaluation/evaluate.mjs temporal-bar --reference target.png --index 0
~~~
