# maguire-io

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/maguire-io/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `maguire-io` · **Catalog anchor** `dadac1dea1ab-p008-67df9d9048:1`

Taxonomy-Based Glyph Design---with a Case Study on Visualizing Workflows of Biological Experiments, p. 8, Fig. 10

**Drawing source**  [MaguireWorkflowGlyph.vue](../_shared/maguire-workflow/MaguireWorkflowGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "category": "material",
  "level": 7
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs maguire-io --example public.png
node evaluation/evaluate.mjs maguire-io --reference target.png --index 0
~~~
