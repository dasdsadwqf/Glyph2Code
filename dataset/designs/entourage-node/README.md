# entourage-node

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `entourage-node` · **Catalog anchor** `1fe935d92bc5-p007-227834517d:1`

Entourage: Visualizing Relationships between Biological Pathways using Contextual Subsets, p. 7, Fig. 5, panel a

**Drawing source**  [EntourageNodeGlyph.vue](../../glyphs/entourage-node/EntourageNodeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "mean": -0.6443298969072165,
  "deviation": 0.09649122807017543,
  "warningDataset": "mutation"
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py entourage-node --example public.png
python evaluation/evaluate.py entourage-node --reference target.png --index 0
~~~
