# collaborative-reading

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `collaborative-reading` · **Catalog anchor** `db75d9748b3a-p006-cbea6dacbe:1`

Collaborative Brushing and Linking for Co-located Visual Analytics of Document Collections, p. 6, Fig. 11, panel a

**Drawing source**  [CollaborativeReadingGlyph.vue](../../glyphs/collaborative-reading/CollaborativeReadingGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py collaborative-reading --example public.png
python evaluation/evaluate.py collaborative-reading --reference target.png --index 0
~~~
