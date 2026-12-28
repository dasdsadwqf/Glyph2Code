# ditop-topic-coin

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ditop-topic-coin` · **Anchor** `276497594d96-p007-4f4215e2d7:1`

Comparative Exploration of Document Collections: a Visual Analytics Approach, p. 7, Fig. 2

**Drawing source**  [TopicCoinGlyph.vue](../../../dataset/glyphs/topic-coin/TopicCoinGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"words":[{"text":"legend","weight":0.5059395995230459},{"text":"projection","weight":0.5118928579641963},{"text":"region","weight":0.5118611674184657},{"text":"spatial","weight":0.5059679289502899},{"text":"area","weight":0.4984856575395187},{"text":"order","weight":0.4862309492632115},{"text":"map","weight":0.5879966411667263},{"text":"trajectory","weight":0.5119109668474708},{"text":"scale","weight":0.48481953867028493},{"text":"symbol","weight":0.5059374203363348},{"text":"data","weight":0.4862309492632115},{"text":"layout","weight":0.5059330619629127}],"distinctiveness":6.13,"classes":[{"assigned":true,"characteristic":3.56},{"assigned":false,"characteristic":null},{"assigned":false,"characteristic":null}]}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py ditop-topic-coin --example public.png
python evaluation/evaluate.py ditop-topic-coin --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/ditop-topic-coin.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
