# silk-circular

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `silk-circular` · **Anchor** `61066b206374-p007-c31e6a5e3e:4`

SilkViser: A Visual Explorer of Blockchain-based Cryptocurrency Transaction Data, p. 7, Fig. 5, panel e

**Drawing source**  [SilkCoinGlyph.vue](../../../dataset/glyphs/silk-coin/SilkCoinGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0,
    0.5,
    0.63,
    0.34
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py silk-circular --example public.png
python evaluation/evaluate.py silk-circular --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/silk-circular.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
