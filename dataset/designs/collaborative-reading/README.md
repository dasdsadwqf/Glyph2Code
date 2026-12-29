# collaborative-reading

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/collaborative-reading/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `collaborative-reading` · **Catalog anchor** `db75d9748b3a-p006-cbea6dacbe:1`

Collaborative Brushing and Linking for Co-located Visual Analytics of Document Collections, p. 6, Fig. 11, panel a

**Drawing source**  [CollaborativeReadingGlyph.vue](CollaborativeReadingGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "read": [
    false,
    true,
    false,
    true
  ],
  "viewFrom": "orange"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs collaborative-reading --example public.png
node evaluation/evaluate.mjs collaborative-reading --reference target.png --index 0
~~~
