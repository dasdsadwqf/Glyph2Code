# traffic-congestion-intersection

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `traffic-congestion-intersection` · **Anchor** `f15fcb0cd967-p006-f23d12c79f:1`

Visual Cause Analytics for Traffic Congestion, p. 6, Fig. 5, panel c

**Drawing source**  [TrafficCongestionIntersectionGlyph.vue](../../../dataset/glyphs/traffic-congestion-intersection/TrafficCongestionIntersectionGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"roads":[{"share":[0.3,0.6,0.1],"speedKmh":[40,40,40],"entropy":[1,1,0.6]},{"share":[0.2,0.7,0.1],"speedKmh":[10,10,10],"entropy":[0,1,0]},{"share":[0.3,0.5,0.2],"speedKmh":[10,40,5],"entropy":[1,1,0.4]},{"share":[0.3,0.3,0.3],"entropy":[0.2,0.6,0.6]}]}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py traffic-congestion-intersection --example public.png
python evaluation/evaluate.py traffic-congestion-intersection --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/traffic-congestion-intersection.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
