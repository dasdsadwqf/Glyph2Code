# racquet-event

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/racquet-event/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `racquet-event` · **Catalog anchor** `f2d6abe2aa65-p007-f4d23e79e0:1`

Visual Analytics of Multivariate Event Sequence Data in Racquet Sports, p. 7, Fig. 7, panel A

**Drawing source**  [RacquetEventGlyph.vue](RacquetEventGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs racquet-event --example public.png
node evaluation/evaluate.mjs racquet-event --reference target.png --index 0
~~~
