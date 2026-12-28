# silk-coin

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `silk-coin` · **Catalog anchor** `61066b206374-p006-960aae705d:1`

SilkViser: A Visual Explorer of Blockchain-based Cryptocurrency Transaction Data, p. 6, Fig. 4

**Drawing source**  [SilkCoinGlyph.vue](../_shared/silk-coin/SilkCoinGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "inputs": 154,
  "outputs": 21,
  "bytes": 55000,
  "fee": 0.00095795
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs silk-coin --example public.png
node evaluation/evaluate.mjs silk-coin --reference target.png --index 0
~~~
