# temporal-dot

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/temporal-dot/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `temporal-dot` · **Catalog anchor** `fb7d2d132085-p003-015c67a2f5:1`

Evaluation of alternative glyph designs for time series data in a small multiple setting, p. 3, Fig. table 1

**Drawing source**  [TemporalDotSquare.vue](TemporalDotSquare.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{"samples":[{"time":0.0,"value":7.848},{"time":0.0401,"value":7.848},{"time":0.0843,"value":19.004},{"time":0.1275,"value":7.848},{"time":0.1708,"value":27.92},{"time":0.215,"value":-3.352},{"time":0.2592,"value":-3.352},{"time":0.3025,"value":1.084},{"time":0.3457,"value":-10.0},{"time":0.3899,"value":1.084},{"time":0.4342,"value":1.084},{"time":0.4774,"value":30.0},{"time":0.5206,"value":12.284},{"time":0.5649,"value":12.284},{"time":0.6091,"value":16.72},{"time":0.6523,"value":14.524},{"time":0.6956,"value":30.0},{"time":0.7408,"value":19.004},{"time":0.784,"value":19.004},{"time":0.8273,"value":27.92},{"time":0.8715,"value":23.484},{"time":0.9157,"value":19.004},{"time":0.959,"value":27.92},{"time":1.0,"value":16.72}]}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs temporal-dot --example public.png
node evaluation/evaluate.mjs temporal-dot --reference target.png --index 0
~~~
