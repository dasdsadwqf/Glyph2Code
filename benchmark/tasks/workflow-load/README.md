# workflow-load

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `workflow-load` · **Anchor** `d4f281d26eb7-p001-8b7b03f6e4:5`

FlowForge: Guiding the Creation of Multi-Agent Workflows with Design Space Visualization as a Thinking Scaffold, p. 1, Fig. 1, panel A1

**Drawing source**  [WorkflowGlyph.vue](../../../dataset/glyphs/workflow/WorkflowGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py workflow-load --example public.png
python evaluation/evaluate.py workflow-load --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/workflow-load.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
