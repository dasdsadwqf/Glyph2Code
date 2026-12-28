# hyperlic-primitive

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `hyperlic-primitive` · **Anchor** `51f5eee24c55-p003-233c592fca:10`

HyperLIC, p. 3, Fig. 1

**Drawing source**  [HyperlicGlyph.vue](../../../dataset/glyphs/hyperlic/HyperlicGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "shortRatio": 0.5449629358130944,
  "angle": -44.85920649179524
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py hyperlic-primitive --example public.png
python evaluation/evaluate.py hyperlic-primitive --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/hyperlic-primitive.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
