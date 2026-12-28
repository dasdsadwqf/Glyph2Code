# entourage-node

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/entourage-node/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `entourage-node` · **Catalog anchor** `1fe935d92bc5-p007-227834517d:1`

Entourage: Visualizing Relationships between Biological Pathways using Contextual Subsets, p. 7, Fig. 5, panel a

**Drawing source**  [EntourageNodeGlyph.vue](EntourageNodeGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "mean": -0.6443298969072165,
  "deviation": 0.09649122807017543,
  "warningDataset": "mutation"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs entourage-node --example public.png
node evaluation/evaluate.mjs entourage-node --reference target.png --index 0
~~~
