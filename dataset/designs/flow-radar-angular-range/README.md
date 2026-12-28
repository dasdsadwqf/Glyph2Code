# flow-radar-angular-range

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `flow-radar-angular-range` · **Catalog anchor** `c9dc32cfb64b-p004-b6b257975b:3`

Flow Radar Glyphs—Static Visualization of Unsteady Flow with Uncertainty, p. 4, Fig. 8, panel b，第 1 行第 1 列

**Drawing source**  [FlowRadarGlyph.vue](../_shared/flow-radar/FlowRadarGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "bearing": 110.04206,
  "sweepDegrees": 718.58511,
  "spanDegrees": 61.12342
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs flow-radar-angular-range --example public.png
node evaluation/evaluate.mjs flow-radar-angular-range --reference target.png --index 0
~~~
