# workflow-plan

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `workflow-plan` · **Catalog anchor** `d4f281d26eb7-p001-8b7b03f6e4:2`

FlowForge: Guiding the Creation of Multi-Agent Workflows with Design Space Visualization as a Thinking Scaffold, p. 1, Fig. 1, panel A1

**Drawing source**  [WorkflowGlyph.vue](../_shared/workflow/WorkflowGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "parallel": [
    1,
    1,
    1
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs workflow-plan --example public.png
node evaluation/evaluate.mjs workflow-plan --reference target.png --index 0
~~~
