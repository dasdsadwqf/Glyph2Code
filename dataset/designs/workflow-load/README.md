# workflow-load

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/workflow-load/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `workflow-load` · **Catalog anchor** `d4f281d26eb7-p001-8b7b03f6e4:5`

FlowForge: Guiding the Creation of Multi-Agent Workflows with Design Space Visualization as a Thinking Scaffold, p. 1, Fig. 1, panel A1

**Drawing source**  [WorkflowGlyph.vue](../_shared/workflow/WorkflowGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "calls": [
    1.0,
    1.0,
    1.0
  ],
  "selected": false
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs workflow-load --example public.png
node evaluation/evaluate.mjs workflow-load --reference target.png --index 0
~~~
