# havior-topic

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `havior-topic` · **Catalog anchor** `dedf5b86fff8-p006-72ee6da733:1`

Save It for the “Hot” Day: An LLM-Empowered Visual Analytics System for Heat Risk Management, p. 6, Fig. 2, panel B1 左侧

**Drawing source**  [HaviorTopicGlyph.vue](HaviorTopicGlyph.vue)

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs havior-topic --example public.png
node evaluation/evaluate.mjs havior-topic --reference target.png --index 0
~~~
