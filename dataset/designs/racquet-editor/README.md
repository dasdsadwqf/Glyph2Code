# racquet-editor

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/racquet-editor/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `racquet-editor` · **Catalog anchor** `f2d6abe2aa65-p006-ce20a33e9f:1`

Visual Analytics of Multivariate Event Sequence Data in Racquet Sports, p. 6, Fig. 6

**Drawing source**  [RacquetEditorGlyph.vue](RacquetEditorGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs racquet-editor --example public.png
node evaluation/evaluate.mjs racquet-editor --reference target.png --index 0
~~~
