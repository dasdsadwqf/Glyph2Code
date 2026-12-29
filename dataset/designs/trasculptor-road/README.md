# trasculptor-road

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/trasculptor-road/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `trasculptor-road` · **Catalog anchor** `2f7994f1fd5a-p009-bc5a60110e:3`

TraSculptor: Visual Analytics for Enhanced Decision-Making in Road Traffic Planning, p. 9, Fig. 4, panel C

**Drawing source**  [TraSculptorGlyph.vue](TraSculptorGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "capacity": 95.284,
  "volume": 127.474,
  "freeFlowTime": 14.375,
  "travelTime": 20,
  "originalTravelTime": 54,
  "matrixMaxChange": 65
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs trasculptor-road --example public.png
node evaluation/evaluate.mjs trasculptor-road --reference target.png --index 0
~~~
