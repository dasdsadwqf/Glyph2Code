# qball-raw

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/qball-raw/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `qball-raw` · **Catalog anchor** `0d76f296386a-p008-0cce1c0ae5:1`

Sparse q-ball imaging towards efficient visual exploration of HARDI data, p. 8, Fig. 9, panel 字典图板

**Drawing source**  [QBallRawGlyph.vue](QBallRawGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"radii":[1.1,1.075,1.05,1.1,1.1,1.075,1.175,1.075,1.1,1.05,1.2,1.025,1.1,1.2,1.1,1.1,1.275,1.2,1.1,1.125,1.025,1.1,1.15,1.025,1.1,1.15,1.3,1.075,1.125,1.1,1.35,1.175,1.1,1.1,0.975,0.975,1.05,1.2,1.1,1.2,1.15,1.1,1.225,1.075,1.05,1.05,1.075,0.95,0.95,1.25,1.125,1.0,0.975,1.075,1.125,0.975,1.025,1.025,0.9,1.2,0.95,1.05,1.025,1.025]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs qball-raw --example public.png
node evaluation/evaluate.mjs qball-raw --reference target.png --index 0
~~~
