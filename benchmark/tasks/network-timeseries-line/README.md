# network-timeseries-line

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `network-timeseries-line` · **Anchor** `a6118dc12986-p003-7f660ef812:1`

Visualization of graphs with associated timeseries data, p. 3, Fig. 6, panel A

**Drawing source**  [NetworkTimeseriesGlyph.vue](../../../dataset/glyphs/network-timeseries/NetworkTimeseriesGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py network-timeseries-line --example public.png
python evaluation/evaluate.py network-timeseries-line --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/network-timeseries-line.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
