# workflow-plan

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `workflow-plan` · **Anchor** `d4f281d26eb7-p001-8b7b03f6e4:2`

FlowForge: Guiding the Creation of Multi-Agent Workflows with Design Space Visualization as a Thinking Scaffold, p. 1, Fig. 1, panel A1

**Drawing source**  [WorkflowGlyph.vue](../../../dataset/glyphs/workflow/WorkflowGlyph.vue)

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py workflow-plan --example public.png
python evaluation/evaluate.py workflow-plan --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/workflow-plan.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
