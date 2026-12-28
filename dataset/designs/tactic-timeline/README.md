# tactic-timeline

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tactic-timeline/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `tactic-timeline` · **Catalog anchor** `f7e5f1a3bffe-p001-077760afa7:22`

TacticFlow: Visual Analytics of Ever-Changing Tactics in Racket Sports, p. 1, Fig. 1

**Drawing source**  [TacticFlowGlyph.vue](../_shared/tactic-flow/TacticFlowGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"context":1,"before":0.71141,"after":0.67416,"continuing":0,"events":[{"player":"op","attributes":[0,0,1],"frequency":[0.458,0.634,0.119,0.213,0.265,0.26,0.153,0.069,0.601,0.022,0.657,0.237,0.334,0.0,0.43,0.231,0.019,0.0,0.068,0.018,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]},{"player":"ip","attributes":[0,1,0],"frequency":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.001,0.019,0.029,0.016,0.266,0.531,0.593,0.498,0.331,0.334,0.576,0.471,0.106,0.264,0.175,0.49,0.101,0.029,0.316,0.096]}]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tactic-timeline --example public.png
node evaluation/evaluate.mjs tactic-timeline --reference target.png --index 0
~~~
