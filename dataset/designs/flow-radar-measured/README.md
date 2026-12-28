# flow-radar-measured

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `flow-radar-measured` · **Catalog anchor** `c9dc32cfb64b-p001-1e38e38aae:1`

Flow Radar Glyphs—Static Visualization of Unsteady Flow with Uncertainty, p. 1, Fig. 1, panel 左侧雷达图第 1 行第 1 列

**Drawing source**  [FlowRadarGlyph.vue](../_shared/flow-radar/FlowRadarGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs flow-radar-measured --example public.png
node evaluation/evaluate.mjs flow-radar-measured --reference target.png --index 0
~~~
