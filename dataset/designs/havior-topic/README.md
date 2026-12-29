# havior-topic

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/havior-topic/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `havior-topic` · **Catalog anchor** `dedf5b86fff8-p006-72ee6da733:1`

Save It for the “Hot” Day: An LLM-Empowered Visual Analytics System for Heat Risk Management, p. 6, Fig. 2, panel B1 left

**Drawing source**  [HaviorTopicGlyph.vue](HaviorTopicGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs havior-topic --example public.png
node evaluation/evaluate.mjs havior-topic --reference target.png --index 0
~~~
