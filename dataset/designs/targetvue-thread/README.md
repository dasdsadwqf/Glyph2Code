# targetvue-thread

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/targetvue-thread/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `targetvue-thread` · **Catalog anchor** `14bb89116ad2-p015-edb5669e05:3`

Survey on Visual Analysis of Event Sequence Data, p. 15, Fig. 9

**Drawing source**  [TargetVueThreadGlyph.vue](TargetVueThreadGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "userRadiusScale": 1.0,
  "anomalyTone": 1.0,
  "timeRotation": 0.0,
  "extensionScale": 1.0,
  "widthScale": 1.0
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs targetvue-thread --example public.png
node evaluation/evaluate.mjs targetvue-thread --reference target.png --index 0
~~~
