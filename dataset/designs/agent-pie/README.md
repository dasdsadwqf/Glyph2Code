# agent-pie

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/agent-pie/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `agent-pie` · **Catalog anchor** `b52a6b44cc1b-p004-88fa4a273f:1`

Illuminating LLM Coding Agents: Visual Analytics for Deeper Understanding and Enhancement, p. 4, Fig. 4, panel row 1, solution tree 1

**Drawing source**  [AgentPieGlyph.vue](AgentPieGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "bugCount": 18,
  "timeFraction": 0.10486
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs agent-pie --example public.png
node evaluation/evaluate.mjs agent-pie --reference target.png --index 0
~~~
