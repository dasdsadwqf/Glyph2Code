# targetvue-thread

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `targetvue-thread` · **Catalog anchor** `14bb89116ad2-p015-edb5669e05:3`

Survey on Visual Analysis of Event Sequence Data, p. 15, Fig. 9

**Drawing source**  [TargetVueThreadGlyph.vue](../../glyphs/target-vue-thread/TargetVueThreadGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "userRadiusScale": 1.0,
  "anomalyTone": 1.0,
  "timeRotation": 0.0,
  "extensionScale": 1.0,
  "widthScale": 1.0
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py targetvue-thread --example public.png
python evaluation/evaluate.py targetvue-thread --reference target.png --index 0
~~~
