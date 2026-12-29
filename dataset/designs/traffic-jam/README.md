# traffic-jam

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/traffic-jam/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `traffic-jam` · **Catalog anchor** `9380b861ddd6-p007-104786e1cc:1`

Visual Traffic Jam Analysis Based on Trajectory Data, p. 7, Fig. 10, panel a

**Drawing source**  [TrafficJamGlyph.vue](TrafficJamGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "date": "2009-03-02",
  "startMinutes": 560,
  "endMinutes": 600,
  "routeMinutes": [
    40,
    40,
    40,
    40,
    40,
    30,
    30,
    30,
    20,
    20,
    20,
    20
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs traffic-jam --example public.png
node evaluation/evaluate.mjs traffic-jam --reference target.png --index 0
~~~
