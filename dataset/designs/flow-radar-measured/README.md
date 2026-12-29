# flow-radar-measured

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/flow-radar-measured/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `flow-radar-measured` · **Catalog anchor** `c9dc32cfb64b-p001-1e38e38aae:1`

Flow Radar Glyphs—Static Visualization of Unsteady Flow with Uncertainty, p. 1, Fig. 1, panel left radar chart row 1, column 1

**Drawing source**  [FlowRadarGlyph.vue](../_shared/flow-radar/FlowRadarGlyph.vue)

**Public record**  See `variants.default.contract.example` in the [design record](design.json).

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs flow-radar-measured --example public.png
node evaluation/evaluate.mjs flow-radar-measured --reference target.png --index 0
~~~
