# targetvue-z

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/targetvue-z/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `targetvue-z` · **Catalog anchor** `3db54279b8ea-p001-86562dfe76:20`

TargetVue: Visual Analysis of Anomalous User Behaviors in Online Communication Systems, p. 1, Fig. 1, panel b

**Drawing source**  [TargetVueZGlyph.vue](TargetVueZGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"radialOffsets":[0.38799,0.05653,0.02213,0.11909,0.14286,0.04353,0.03808,0.04958,0.1428,0.47297,0.06635,0.24968,0.51357,0.13417,0.3043,0.03734,0.22015,0.19862,0.06115,0.04096,0.04851,0.19215,0.02219,0.14925,0.00269,0.00204,-0.00402,0.09628,0.03894,0.04164,-0.03492,-0.0098,0.09017,0.01986,0.12541,0.07753,-0.01973,-0.03895,0.10748,0.10986,0.04137,0.07834,0.02663,0.06067,0.21813,0.16404,0.0796,0.08383,0.08219,0.1229,0.00326,0.09969,0.02162,0.00834],"importanceRadius":0.32499,"anomalyTone":0.5754}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs targetvue-z --example public.png
node evaluation/evaluate.mjs targetvue-z --reference target.png --index 0
~~~
