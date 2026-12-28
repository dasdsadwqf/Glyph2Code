# orderability-orientation

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `orderability-orientation` · **Anchor** `6370e205fcda-p003-c02e165fc5:61`

How Ordered Is It? On the Perceptual Orderability of Visual Channels, p. 3, Fig. 2, panel e，第 1 列

**Drawing source**  [OrderabilityGlyph.vue](../../../dataset/glyphs/orderability/OrderabilityGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "value": 37.2
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py orderability-orientation --example public.png
python evaluation/evaluate.py orderability-orientation --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/orderability-orientation.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
