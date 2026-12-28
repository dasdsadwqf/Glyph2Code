# collaborative-reading

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `collaborative-reading` · **Anchor** `db75d9748b3a-p006-cbea6dacbe:1`

Collaborative Brushing and Linking for Co-located Visual Analytics of Document Collections, p. 6, Fig. 11, panel a

**Drawing source**  [CollaborativeReadingGlyph.vue](../../../dataset/glyphs/collaborative-reading/CollaborativeReadingGlyph.vue)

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py collaborative-reading --example public.png
python evaluation/evaluate.py collaborative-reading --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/collaborative-reading.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
