# silk-rose

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `silk-rose` · **Catalog anchor** `61066b206374-p007-c31e6a5e3e:2`

SilkViser: A Visual Explorer of Blockchain-based Cryptocurrency Transaction Data, p. 7, Fig. 5, panel c

**Drawing source**  [SilkCoinGlyph.vue](../_shared/silk-coin/SilkCoinGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    1.0,
    0.24017651347169727,
    0.17965731475653082,
    0.5920098367074594
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs silk-rose --example public.png
node evaluation/evaluate.mjs silk-rose --reference target.png --index 0
~~~
