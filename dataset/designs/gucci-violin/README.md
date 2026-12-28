# gucci-violin

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/gucci-violin/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `gucci-violin` · **Catalog anchor** `b58d4498e8ab-p008-7c73ebb5d0:1`

<i>GUCCI</i> - Guided Cardiac Cohort Investigation of Blood Flow Data, p. 8, Fig. 9

**Drawing source**  [RegisteredGucciViolin.vue](RegisteredGucciViolin.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"series":[[0.267,0.199,0.172,0.15,0.14,0.16,0.19,0.335,0.341,0.309,0.406,0.388,0.363,0.375,0.307,0.302,0.296,0.176],[0.215,0.172,0.16,0.132,0.125,0.14,0.167,0.213,0.277,0.318,0.301,0.275,0.275,0.258,0.274,0.258,0.228,0.294],[0.231,0.185,0.165,0.162,0.143,0.157,0.185,0.301,0.238,0.228,0.272,0.272,0.271,0.316,0.258,0.242,0.353,0.367],[0.296,0.232,0.19,0.178,0.14,0.132,0.16,0.28,0.277,0.301,0.443,0.337,0.435,0.575,0.348,0.286,0.358,0.429],[0.203,0.178,0.15,0.137,0.135,0.125,0.125,0.185,0.203,0.22,0.26,0.25,0.243,0.275,0.286,0.258,0.228,0.172],[0.274,0.228,0.185,0.154,0.153,0.179,0.194,0.243,0.243,0.297,0.433,0.351,0.267,0.32,0.382,0.41,0.341,0.244]]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs gucci-violin --example public.png
node evaluation/evaluate.mjs gucci-violin --reference target.png --index 0
~~~
