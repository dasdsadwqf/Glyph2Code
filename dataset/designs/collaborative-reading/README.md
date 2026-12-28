# collaborative-reading

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/collaborative-reading/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `collaborative-reading` · **Catalog anchor** `db75d9748b3a-p006-cbea6dacbe:1`

Collaborative Brushing and Linking for Co-located Visual Analytics of Document Collections, p. 6, Fig. 11, panel a

**Drawing source**  [CollaborativeReadingGlyph.vue](CollaborativeReadingGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs collaborative-reading --example public.png
node evaluation/evaluate.mjs collaborative-reading --reference target.png --index 0
~~~
