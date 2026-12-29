# shortcutlens-blocks

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/shortcutlens-blocks/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `shortcutlens-blocks` · **Catalog anchor** `9926799e074c-p005-9533d032a9:1`

ShortcutLens: A Visual Analytics Approach for Exploring Shortcuts in Natural Language Understanding Dataset, p. 5, Fig. 2, panel a

**Drawing source**  [ShortcutLensBlocksGlyph.vue](ShortcutLensBlocksGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "densityScale": 1,
  "productivity": 0.9027777777777778,
  "prediction": "true"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs shortcutlens-blocks --example public.png
node evaluation/evaluate.mjs shortcutlens-blocks --reference target.png --index 0
~~~
