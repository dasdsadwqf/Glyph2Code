# racquet-editor

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `racquet-editor` · **Anchor** `f2d6abe2aa65-p006-ce20a33e9f:1`

Visual Analytics of Multivariate Event Sequence Data in Racquet Sports, p. 6, Fig. 6

**Drawing source**  [RacquetEditorGlyph.vue](../../../dataset/glyphs/racquet-editor/RacquetEditorGlyph.vue)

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py racquet-editor --example public.png
python evaluation/evaluate.py racquet-editor --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/racquet-editor.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
