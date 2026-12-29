# entourage-node

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/entourage-node/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `entourage-node` · **Catalog anchor** `1fe935d92bc5-p007-227834517d:1`

Entourage: Visualizing Relationships between Biological Pathways using Contextual Subsets, p. 7, Fig. 5, panel a

**Drawing source**  [EntourageNodeGlyph.vue](EntourageNodeGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "mean": -0.6443298969072165,
  "deviation": 0.09649122807017543,
  "warningDataset": "mutation"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs entourage-node --example public.png
node evaluation/evaluate.mjs entourage-node --reference target.png --index 0
~~~
