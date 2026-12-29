# flow-radar-angular-range

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/flow-radar-angular-range/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `flow-radar-angular-range` · **Catalog anchor** `c9dc32cfb64b-p004-b6b257975b:3`

Flow Radar Glyphs—Static Visualization of Unsteady Flow with Uncertainty, p. 4, Fig. 8, panel b, row 1, column 1

**Drawing source**  [FlowRadarGlyph.vue](../_shared/flow-radar/FlowRadarGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "bearing": 110.04206,
  "sweepDegrees": 718.58511,
  "spanDegrees": 61.12342
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs flow-radar-angular-range --example public.png
node evaluation/evaluate.mjs flow-radar-angular-range --reference target.png --index 0
~~~
