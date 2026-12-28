# xmdv-star

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `xmdv-star` · **Anchor** `dbf171f7f585-p007-7d56951ee2:1`

XmdvTool: integrating multiple methods for visualizing multivariate data, p. 7, Fig. 2

**Drawing source**  [OrderedStarGlyph.vue](../../../dataset/glyphs/ordered-star/OrderedStarGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    260.35,
    11.0,
    455.5,
    178.15,
    133.9,
    93.4,
    8.6
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py xmdv-star --example public.png
python evaluation/evaluate.py xmdv-star --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/xmdv-star.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
