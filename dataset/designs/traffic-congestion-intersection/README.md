# traffic-congestion-intersection

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/traffic-congestion-intersection/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `traffic-congestion-intersection` · **Catalog anchor** `f15fcb0cd967-p006-f23d12c79f:1`

Visual Cause Analytics for Traffic Congestion, p. 6, Fig. 5, panel c

**Drawing source**  [TrafficCongestionIntersectionGlyph.vue](TrafficCongestionIntersectionGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"roads":[{"share":[0.3,0.6,0.1],"speedKmh":[40,40,40],"entropy":[1,1,0.6]},{"share":[0.2,0.7,0.1],"speedKmh":[10,10,10],"entropy":[0,1,0]},{"share":[0.3,0.5,0.2],"speedKmh":[10,40,5],"entropy":[1,1,0.4]},{"share":[0.3,0.3,0.3],"entropy":[0.2,0.6,0.6]}]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs traffic-congestion-intersection --example public.png
node evaluation/evaluate.mjs traffic-congestion-intersection --reference target.png --index 0
~~~
