# network-timeseries-line

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/network-timeseries-line/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `network-timeseries-line` · **Catalog anchor** `a6118dc12986-p003-7f660ef812:1`

Visualization of graphs with associated timeseries data, p. 3, Fig. 6, panel A

**Drawing source**  [NetworkTimeseriesGlyph.vue](../_shared/network-timeseries/NetworkTimeseriesGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "values": [
    2.414,
    3.103,
    3.793,
    4.828,
    6.152,
    4.828,
    3.448,
    1.447,
    -1.259,
    -3.685
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs network-timeseries-line --example public.png
node evaluation/evaluate.mjs network-timeseries-line --reference target.png --index 0
~~~
