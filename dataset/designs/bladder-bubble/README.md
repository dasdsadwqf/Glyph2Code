# bladder-bubble

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/bladder-bubble/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `bladder-bubble` · **Catalog anchor** `f95b404a1c2e-p005-c8dfc699ca:1`

Bladder Runner: Visual Analytics for the Exploration of RT-Induced Bladder Toxicity in a Cohort Study, p. 5, Fig. 4

**Drawing source**  [BladderBubbleGlyph.vue](BladderBubbleGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "volume": 370.51805,
  "cluster": 1
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs bladder-bubble --example public.png
node evaluation/evaluate.mjs bladder-bubble --reference target.png --index 0
~~~
