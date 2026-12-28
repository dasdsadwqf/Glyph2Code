# silk-flower

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `silk-flower` · **Anchor** `61066b206374-p007-c31e6a5e3e:3`

SilkViser: A Visual Explorer of Blockchain-based Cryptocurrency Transaction Data, p. 7, Fig. 5, panel d

**Drawing source**  [SilkCoinGlyph.vue](../../../dataset/glyphs/silk-coin/SilkCoinGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.5124059909522044,
    0.6990368165506587,
    0.3408909747529579,
    0.3617041317874655
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py silk-flower --example public.png
python evaluation/evaluate.py silk-flower --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/silk-flower.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
