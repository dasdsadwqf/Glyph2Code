# tonal-harmony

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tonal-harmony/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `tonal-harmony` · **Catalog anchor** `1c6d929cac4d-p004-58bfbe319c:1`

Visualization of Tonal Harmony for Jazz Lead Sheets, p. 4, Fig. 5

**Drawing source**  [TonalHarmonyGlyph.vue](TonalHarmonyGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tonal-harmony --example public.png
node evaluation/evaluate.mjs tonal-harmony --reference target.png --index 0
~~~
