# innovation-node

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/innovation-node/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `innovation-node` · **Catalog anchor** `d371142cef15-p006-836752f2a0:1`

InnovationInsights: A Visual Analytics Approach for Understanding the Dual Frontiers of Science and Technology, p. 6, Fig. 4

**Drawing source**  [InnovationNodeGlyph.vue](InnovationNodeGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "id": "paper group",
  "paperCount": 13,
  "meanPatentCitations": 0
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs innovation-node --example public.png
node evaluation/evaluate.mjs innovation-node --reference target.png --index 0
~~~
