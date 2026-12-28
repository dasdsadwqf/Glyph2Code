# agent-vis-radar

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/agent-vis-radar/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `agent-vis-radar` · **Catalog anchor** `2263a56757ed-p008-a98552d7d7:6`

AgentVis: Visual Analysis of Agent Behavior With Hierarchical Glyphs, p. 8, Fig. 3

**Drawing source**  [AgentVisGlyph.vue](../_shared/agent-vis/AgentVisGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"agentCount":27,"departments":[{"id":"unknown","color":"#588ac3","weight":3,"values":[0.13693724127705378,0.20321981691904503,0.2782463071123902,0.24283338066540547,0.22343229558812028,0.5583503226095163]},{"id":"other","color":"#ffa532","weight":10,"values":[0.2252210015018823,0.24711724088440803,0.3015056100774502,0.22370636073443928,0.29831249830971335,0.6086119113339071]},{"id":"tech-support","color":"#ff6669","weight":1,"values":[0.23388668381027408,0.15448879961855153,0.2354918632869626,0.22097156278834648,0.16801288852338483,0.8273525179698016]},{"id":"sales","color":"#86dbd2","weight":1,"values":[0.2123776632571875,0.2638834444190732,0.6222678026359533,0.2328394066465961,0.2721258272184141,0.5337493081629984]},{"id":"billing","color":"#64b758","weight":11,"values":[0.23935094466428455,0.27461260344237115,0.34717201232773826,0.23677784261416185,0.2834822002553667,0.576937683752502]},{"id":"retention","color":"#b1856b","weight":1,"values":[0.18644027664991578,0.25649607576717554,0.18301747995555662,0.21601255045651546,0.29777657065652224,0.6823641260320635]}]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs agent-vis-radar --example public.png
node evaluation/evaluate.mjs agent-vis-radar --reference target.png --index 0
~~~
