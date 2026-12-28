# bladder-bubble

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `bladder-bubble` · **Anchor** `f95b404a1c2e-p005-c8dfc699ca:1`

Bladder Runner: Visual Analytics for the Exploration of RT-Induced Bladder Toxicity in a Cohort Study, p. 5, Fig. 4

**Drawing source**  [BladderBubbleGlyph.vue](../../../dataset/glyphs/bladder-bubble/BladderBubbleGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "volume": 370.51805,
  "cluster": 1
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py bladder-bubble --example public.png
python evaluation/evaluate.py bladder-bubble --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/bladder-bubble.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
