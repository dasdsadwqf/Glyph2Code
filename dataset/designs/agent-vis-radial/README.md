# agent-vis-radial

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/agent-vis-radial/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `agent-vis-radial` · **Catalog anchor** `2263a56757ed-p008-a98552d7d7:2`

AgentVis: Visual Analysis of Agent Behavior With Hierarchical Glyphs, p. 8, Fig. 3

**Drawing source**  [AgentVisGlyph.vue](../_shared/agent-vis/AgentVisGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"agentCount":27,"departments":[{"id":"unknown","color":"#588ac3","weight":3,"values":[0,0,0,0,0,0]},{"id":"other","color":"#ffa532","weight":10,"values":[0,0,0,0,0,0]},{"id":"tech-support","color":"#ff6669","weight":1,"values":[0,0,0,0,0,0]},{"id":"sales","color":"#86dbd2","weight":1,"values":[0,0,0,0,0,0]},{"id":"billing","color":"#64b758","weight":11,"values":[0,0,0,0,0,0]},{"id":"retention","color":"#b1856b","weight":1,"values":[0,0,0,0,0,0]}],"values":[0.1,0.11,0.31,0.075,0.147,0.54]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs agent-vis-radial --example public.png
node evaluation/evaluate.mjs agent-vis-radial --reference target.png --index 0
~~~
