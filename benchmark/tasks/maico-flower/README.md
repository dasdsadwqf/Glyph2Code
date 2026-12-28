# maico-flower

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `maico-flower` · **Anchor** `d29387e09875-p011-bbfec6f69a:1`

MAICO: A Visualization Design Study on AI-Assisted Music Composition, p. 11, Fig. 11

**Drawing source**  [FlowerGlyph.vue](../../../dataset/glyphs/flower/FlowerGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "lengths": [
    4.5,
    6.25,
    13.25,
    7.0
  ],
  "model": "green",
  "background": "#fffdf5"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py maico-flower --example public.png
python evaluation/evaluate.py maico-flower --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/maico-flower.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
