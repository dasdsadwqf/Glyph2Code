# pareto-radial

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/pareto-radial/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `pareto-radial` · **Catalog anchor** `680f0b3b9dba-p004-4c74cc48a4:1`

Self-organizing maps for multi-objective pareto frontiers, p. 4, Fig. 1, panel proposed

**Drawing source**  [ParetoRadialGlyph.vue](ParetoRadialGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "values": [
    0.929,
    1,
    0.064,
    0.6,
    0.814
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs pareto-radial --example public.png
node evaluation/evaluate.mjs pareto-radial --reference target.png --index 0
~~~
