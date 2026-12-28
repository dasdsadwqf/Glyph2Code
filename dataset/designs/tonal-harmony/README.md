# tonal-harmony

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tonal-harmony` · **Catalog anchor** `1c6d929cac4d-p004-58bfbe319c:1`

Visualization of Tonal Harmony for Jazz Lead Sheets, p. 4, Fig. 5

**Drawing source**  [TonalHarmonyGlyph.vue](TonalHarmonyGlyph.vue)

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
node evaluation/evaluate.mjs tonal-harmony --example public.png
node evaluation/evaluate.mjs tonal-harmony --reference target.png --index 0
~~~
