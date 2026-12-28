# agent-pie

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/agent-pie/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `agent-pie` · **Catalog anchor** `b52a6b44cc1b-p004-88fa4a273f:1`

Illuminating LLM Coding Agents: Visual Analytics for Deeper Understanding and Enhancement, p. 4, Fig. 4, panel 第 1 行第 1 棵解树

**Drawing source**  [AgentPieGlyph.vue](AgentPieGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "bugCount": 18,
  "timeFraction": 0.10486
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs agent-pie --example public.png
node evaluation/evaluate.mjs agent-pie --reference target.png --index 0
~~~
