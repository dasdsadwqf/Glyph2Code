# shortcutlens-blocks

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/shortcutlens-blocks/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `shortcutlens-blocks` · **Catalog anchor** `9926799e074c-p005-9533d032a9:1`

ShortcutLens: A Visual Analytics Approach for Exploring Shortcuts in Natural Language Understanding Dataset, p. 5, Fig. 2, panel a

**Drawing source**  [ShortcutLensBlocksGlyph.vue](ShortcutLensBlocksGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "densityScale": 1,
  "productivity": 0.9027777777777778,
  "prediction": "true"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs shortcutlens-blocks --example public.png
node evaluation/evaluate.mjs shortcutlens-blocks --reference target.png --index 0
~~~
