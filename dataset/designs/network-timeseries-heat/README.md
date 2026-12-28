# network-timeseries-heat

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/network-timeseries-heat/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `network-timeseries-heat` · **Catalog anchor** `a6118dc12986-p003-7f660ef812:4`

Visualization of graphs with associated timeseries data, p. 3, Fig. 6, panel B

**Drawing source**  [NetworkTimeseriesGlyph.vue](../_shared/network-timeseries/NetworkTimeseriesGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs network-timeseries-heat --example public.png
node evaluation/evaluate.mjs network-timeseries-heat --reference target.png --index 0
~~~
