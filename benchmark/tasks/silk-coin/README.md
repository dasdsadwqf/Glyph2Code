# silk-coin

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `silk-coin` · **Anchor** `61066b206374-p006-960aae705d:1`

SilkViser: A Visual Explorer of Blockchain-based Cryptocurrency Transaction Data, p. 6, Fig. 4

**Drawing source**  [SilkCoinGlyph.vue](../../../dataset/glyphs/silk-coin/SilkCoinGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "inputs": 154,
  "outputs": 21,
  "bytes": 55000,
  "fee": 0.00095795
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py silk-coin --example public.png
python evaluation/evaluate.py silk-coin --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/silk-coin.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
