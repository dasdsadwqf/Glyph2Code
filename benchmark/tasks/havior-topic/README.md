# havior-topic

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `havior-topic` · **Anchor** `dedf5b86fff8-p006-72ee6da733:1`

Save It for the “Hot” Day: An LLM-Empowered Visual Analytics System for Heat Risk Management, p. 6, Fig. 2, panel B1 左侧

**Drawing source**  [HaviorTopicGlyph.vue](../../../dataset/glyphs/havior-topic/HaviorTopicGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "tone": 0.93917,
  "state": "normal",
  "label": [
    "High",
    "temperature",
    "hazard",
    "response"
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py havior-topic --example public.png
python evaluation/evaluate.py havior-topic --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/havior-topic.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
