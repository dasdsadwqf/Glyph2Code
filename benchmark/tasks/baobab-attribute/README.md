# baobab-attribute

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `baobab-attribute` · **Anchor** `8070aad398c5-p008-f89d2e3d97:24`

BaobabView: Interactive construction and analysis of decision trees, p. 8, Fig. 11

**Drawing source**  [BaobabGlyph.vue](../../../dataset/glyphs/baobab/BaobabGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py baobab-attribute --example public.png
python evaluation/evaluate.py baobab-attribute --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/baobab-attribute.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
