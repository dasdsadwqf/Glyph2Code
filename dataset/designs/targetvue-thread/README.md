# targetvue-thread

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/targetvue-thread/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `targetvue-thread` · **Catalog anchor** `14bb89116ad2-p015-edb5669e05:3`

Survey on Visual Analysis of Event Sequence Data, p. 15, Fig. 9

**Drawing source**  [TargetVueThreadGlyph.vue](TargetVueThreadGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "userRadiusScale": 1.0,
  "anomalyTone": 1.0,
  "timeRotation": 0.0,
  "extensionScale": 1.0,
  "widthScale": 1.0
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs targetvue-thread --example public.png
node evaluation/evaluate.mjs targetvue-thread --reference target.png --index 0
~~~
