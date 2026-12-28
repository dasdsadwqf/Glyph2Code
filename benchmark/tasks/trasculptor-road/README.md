# trasculptor-road

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `trasculptor-road` · **Anchor** `2f7994f1fd5a-p009-bc5a60110e:3`

TraSculptor: Visual Analytics for Enhanced Decision-Making in Road Traffic Planning, p. 9, Fig. 4, panel C

**Drawing source**  [TraSculptorGlyph.vue](../../../dataset/glyphs/tra-sculptor/TraSculptorGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py trasculptor-road --example public.png
python evaluation/evaluate.py trasculptor-road --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/trasculptor-road.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
