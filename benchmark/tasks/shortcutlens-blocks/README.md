# shortcutlens-blocks

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `shortcutlens-blocks` · **Anchor** `9926799e074c-p005-9533d032a9:1`

ShortcutLens: A Visual Analytics Approach for Exploring Shortcuts in Natural Language Understanding Dataset, p. 5, Fig. 2, panel a

**Drawing source**  [ShortcutLensBlocksGlyph.vue](../../../dataset/glyphs/shortcut-lens-blocks/ShortcutLensBlocksGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "densityScale": 1,
  "productivity": 0.9027777777777778,
  "prediction": "true"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py shortcutlens-blocks --example public.png
python evaluation/evaluate.py shortcutlens-blocks --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/shortcutlens-blocks.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
