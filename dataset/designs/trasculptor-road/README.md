# trasculptor-road

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/trasculptor-road/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `trasculptor-road` · **Catalog anchor** `2f7994f1fd5a-p009-bc5a60110e:3`

TraSculptor: Visual Analytics for Enhanced Decision-Making in Road Traffic Planning, p. 9, Fig. 4, panel C

**Drawing source**  [TraSculptorGlyph.vue](TraSculptorGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs trasculptor-road --example public.png
node evaluation/evaluate.mjs trasculptor-road --reference target.png --index 0
~~~
