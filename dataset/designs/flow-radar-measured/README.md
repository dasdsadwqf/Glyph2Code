# flow-radar-measured

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/flow-radar-measured/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `flow-radar-measured` · **Catalog anchor** `c9dc32cfb64b-p001-1e38e38aae:1`

Flow Radar Glyphs—Static Visualization of Unsteady Flow with Uncertainty, p. 1, Fig. 1, panel 左侧雷达图第 1 行第 1 列

**Drawing source**  [FlowRadarGlyph.vue](../_shared/flow-radar/FlowRadarGlyph.vue)

**Public record**  Open the full example field in [contract.json](public-example/contract.json). The record is too long to display here.

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs flow-radar-measured --example public.png
node evaluation/evaluate.mjs flow-radar-measured --reference target.png --index 0
~~~
