# maguire-io

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/maguire-io/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `maguire-io` · **Catalog anchor** `dadac1dea1ab-p008-67df9d9048:1`

Taxonomy-Based Glyph Design---with a Case Study on Visualizing Workflows of Biological Experiments, p. 8, Fig. 10

**Drawing source**  [MaguireWorkflowGlyph.vue](../_shared/maguire-workflow/MaguireWorkflowGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "category": "material",
  "level": 7
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs maguire-io --example public.png
node evaluation/evaluate.mjs maguire-io --reference target.png --index 0
~~~
