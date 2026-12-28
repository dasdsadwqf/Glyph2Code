# silk-flower

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `silk-flower` · **Catalog anchor** `61066b206374-p007-c31e6a5e3e:3`

SilkViser: A Visual Explorer of Blockchain-based Cryptocurrency Transaction Data, p. 7, Fig. 5, panel d

**Drawing source**  [SilkCoinGlyph.vue](../_shared/silk-coin/SilkCoinGlyph.vue)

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs silk-flower --example public.png
node evaluation/evaluate.mjs silk-flower --reference target.png --index 0
~~~
