# traffic-jam

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `traffic-jam` · **Anchor** `9380b861ddd6-p007-104786e1cc:1`

Visual Traffic Jam Analysis Based on Trajectory Data, p. 7, Fig. 10, panel a

**Drawing source**  [TrafficJamGlyph.vue](../../../dataset/glyphs/traffic-jam/TrafficJamGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py traffic-jam --example public.png
python evaluation/evaluate.py traffic-jam --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/traffic-jam.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
