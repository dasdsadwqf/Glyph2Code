# racquet-event

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `racquet-event` · **Catalog anchor** `f2d6abe2aa65-p007-f4d23e79e0:1`

Visual Analytics of Multivariate Event Sequence Data in Racquet Sports, p. 7, Fig. 7, panel A

**Drawing source**  [RacquetEventGlyph.vue](RacquetEventGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs racquet-event --example public.png
node evaluation/evaluate.mjs racquet-event --reference target.png --index 0
~~~
