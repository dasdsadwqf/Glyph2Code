# tonal-harmony

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tonal-harmony` · **Catalog anchor** `1c6d929cac4d-p004-58bfbe319c:1`

Visualization of Tonal Harmony for Jazz Lead Sheets, p. 4, Fig. 5

**Drawing source**  [TonalHarmonyGlyph.vue](../../glyphs/tonal-harmony/TonalHarmonyGlyph.vue)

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tonal-harmony --example public.png
python evaluation/evaluate.py tonal-harmony --reference target.png --index 0
~~~
