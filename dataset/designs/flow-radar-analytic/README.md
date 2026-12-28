# flow-radar-analytic

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `flow-radar-analytic` · **Catalog anchor** `c9dc32cfb64b-p002-e85d31d334:2`

Flow Radar Glyphs—Static Visualization of Unsteady Flow with Uncertainty, p. 2, Fig. 3, panel b，第 1 行第 1 列

**Drawing source**  [FlowRadarGlyph.vue](../_shared/flow-radar/FlowRadarGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "spatialX": 0.1,
  "exponent": 3.0
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs flow-radar-analytic --example public.png
node evaluation/evaluate.mjs flow-radar-analytic --reference target.png --index 0
~~~
