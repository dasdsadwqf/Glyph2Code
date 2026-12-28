# tonal-harmony

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tonal-harmony` · **Anchor** `1c6d929cac4d-p004-58bfbe319c:1`

Visualization of Tonal Harmony for Jazz Lead Sheets, p. 4, Fig. 5

**Drawing source**  [TonalHarmonyGlyph.vue](../../../dataset/glyphs/tonal-harmony/TonalHarmonyGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "present": true,
    "root": 3,
    "quality": "minor7",
    "harmonicClass": "modal-interchange",
    "chordKey": 1,
    "contextKey": 10
  },
  "context": {}
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tonal-harmony --example public.png
python evaluation/evaluate.py tonal-harmony --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/tonal-harmony.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
