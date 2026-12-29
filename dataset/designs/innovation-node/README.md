# innovation-node

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/innovation-node/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `innovation-node` · **Catalog anchor** `d371142cef15-p006-836752f2a0:1`

InnovationInsights: A Visual Analytics Approach for Understanding the Dual Frontiers of Science and Technology, p. 6, Fig. 4

**Drawing source**  [InnovationNodeGlyph.vue](InnovationNodeGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "id": "paper group",
  "paperCount": 13,
  "meanPatentCitations": 0
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs innovation-node --example public.png
node evaluation/evaluate.mjs innovation-node --reference target.png --index 0
~~~
