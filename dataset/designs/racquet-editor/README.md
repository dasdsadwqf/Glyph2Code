# racquet-editor

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `racquet-editor` · **Catalog anchor** `f2d6abe2aa65-p006-ce20a33e9f:1`

Visual Analytics of Multivariate Event Sequence Data in Racquet Sports, p. 6, Fig. 6

**Drawing source**  [RacquetEditorGlyph.vue](RacquetEditorGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "strikeTechnique": "control",
    "ballPosition": "forehand",
    "strikePosition": "forehand"
  },
  "context": {}
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs racquet-editor --example public.png
node evaluation/evaluate.mjs racquet-editor --reference target.png --index 0
~~~
