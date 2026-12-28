# havior-topic

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/havior-topic/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `havior-topic` · **Catalog anchor** `dedf5b86fff8-p006-72ee6da733:1`

Save It for the “Hot” Day: An LLM-Empowered Visual Analytics System for Heat Risk Management, p. 6, Fig. 2, panel B1 左侧

**Drawing source**  [HaviorTopicGlyph.vue](HaviorTopicGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs havior-topic --example public.png
node evaluation/evaluate.mjs havior-topic --reference target.png --index 0
~~~
