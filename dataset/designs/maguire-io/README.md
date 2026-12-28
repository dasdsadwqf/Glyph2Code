# maguire-io

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `maguire-io` · **Catalog anchor** `dadac1dea1ab-p008-67df9d9048:1`

Taxonomy-Based Glyph Design---with a Case Study on Visualizing Workflows of Biological Experiments, p. 8, Fig. 10

**Drawing source**  [MaguireWorkflowGlyph.vue](../_shared/maguire-workflow/MaguireWorkflowGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "category": "material",
  "level": 7
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs maguire-io --example public.png
node evaluation/evaluate.mjs maguire-io --reference target.png --index 0
~~~
