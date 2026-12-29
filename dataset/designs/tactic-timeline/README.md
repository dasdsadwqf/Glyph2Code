# tactic-timeline

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tactic-timeline/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `tactic-timeline` · **Catalog anchor** `f7e5f1a3bffe-p001-077760afa7:22`

TacticFlow: Visual Analytics of Ever-Changing Tactics in Racket Sports, p. 1, Fig. 1

**Drawing source**  [TacticFlowGlyph.vue](../_shared/tactic-flow/TacticFlowGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{"context":1,"before":0.71141,"after":0.67416,"continuing":0,"events":[{"player":"op","attributes":[0,0,1],"frequency":[0.458,0.634,0.119,0.213,0.265,0.26,0.153,0.069,0.601,0.022,0.657,0.237,0.334,0.0,0.43,0.231,0.019,0.0,0.068,0.018,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]},{"player":"ip","attributes":[0,1,0],"frequency":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.001,0.019,0.029,0.016,0.266,0.531,0.593,0.498,0.331,0.334,0.576,0.471,0.106,0.264,0.175,0.49,0.101,0.029,0.316,0.096]}]}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tactic-timeline --example public.png
node evaluation/evaluate.mjs tactic-timeline --reference target.png --index 0
~~~
