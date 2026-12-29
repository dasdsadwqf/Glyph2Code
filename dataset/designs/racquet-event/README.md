# racquet-event

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/racquet-event/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `racquet-event` · **Catalog anchor** `f2d6abe2aa65-p007-f4d23e79e0:1`

Visual Analytics of Multivariate Event Sequence Data in Racquet Sports, p. 7, Fig. 7, panel A

**Drawing source**  [RacquetEventGlyph.vue](RacquetEventGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "ballPos": [
    1,
    0
  ],
  "strikePose": 2,
  "strikeTech": "offensive"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs racquet-event --example public.png
node evaluation/evaluate.mjs racquet-event --reference target.png --index 0
~~~
