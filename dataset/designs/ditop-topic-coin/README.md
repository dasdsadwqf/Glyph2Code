# ditop-topic-coin

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ditop-topic-coin/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `ditop-topic-coin` · **Catalog anchor** `276497594d96-p007-4f4215e2d7:1`

Comparative Exploration of Document Collections: a Visual Analytics Approach, p. 7, Fig. 2

**Drawing source**  [TopicCoinGlyph.vue](TopicCoinGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"words":[{"text":"legend","weight":0.5059395995230459},{"text":"projection","weight":0.5118928579641963},{"text":"region","weight":0.5118611674184657},{"text":"spatial","weight":0.5059679289502899},{"text":"area","weight":0.4984856575395187},{"text":"order","weight":0.4862309492632115},{"text":"map","weight":0.5879966411667263},{"text":"trajectory","weight":0.5119109668474708},{"text":"scale","weight":0.48481953867028493},{"text":"symbol","weight":0.5059374203363348},{"text":"data","weight":0.4862309492632115},{"text":"layout","weight":0.5059330619629127}],"distinctiveness":6.13,"classes":[{"assigned":true,"characteristic":3.56},{"assigned":false,"characteristic":null},{"assigned":false,"characteristic":null}]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ditop-topic-coin --example public.png
node evaluation/evaluate.mjs ditop-topic-coin --reference target.png --index 0
~~~
