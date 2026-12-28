# temporal-star

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/temporal-star/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `temporal-star` · **Catalog anchor** `fb7d2d132085-p003-015c67a2f5:4`

Evaluation of alternative glyph designs for time series data in a small multiple setting, p. 3, Fig. 表 1, panel Star Glyph 行

**Drawing source**  [TemporalGlyph.vue](../_shared/temporal/TemporalGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"samples":[{"time":0.0,"value":8.848},{"time":0.0417,"value":10.0},{"time":0.0833,"value":18.46},{"time":0.125,"value":10.0},{"time":0.1667,"value":25.0},{"time":0.2083,"value":-1.152},{"time":0.25,"value":-0.384},{"time":0.2917,"value":3.076},{"time":0.3333,"value":-4.232},{"time":0.375,"value":2.308},{"time":0.4167,"value":2.692},{"time":0.4583,"value":26.924},{"time":0.5,"value":12.308},{"time":0.5417,"value":11.54},{"time":0.5833,"value":16.152},{"time":0.625,"value":15.384},{"time":0.6667,"value":27.308},{"time":0.7083,"value":18.848},{"time":0.75,"value":18.076},{"time":0.7917,"value":26.152},{"time":0.8333,"value":22.308},{"time":0.875,"value":18.46},{"time":0.9167,"value":25.768},{"time":0.9583,"value":16.54}]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs temporal-star --example public.png
node evaluation/evaluate.mjs temporal-star --reference target.png --index 0
~~~
