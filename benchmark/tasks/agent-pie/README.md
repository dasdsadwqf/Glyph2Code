# agent-pie

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `agent-pie` · **Anchor** `b52a6b44cc1b-p004-88fa4a273f:1`

Illuminating LLM Coding Agents: Visual Analytics for Deeper Understanding and Enhancement, p. 4, Fig. 4, panel 第 1 行第 1 棵解树

**Drawing source**  [AgentPieGlyph.vue](../../../dataset/glyphs/agent-pie/AgentPieGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "bugCount": 18,
  "timeFraction": 0.10486
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py agent-pie --example public.png
python evaluation/evaluate.py agent-pie --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/agent-pie.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
