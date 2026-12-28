# silk-coin

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/silk-coin/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `silk-coin` · **Catalog anchor** `61066b206374-p006-960aae705d:1`

SilkViser: A Visual Explorer of Blockchain-based Cryptocurrency Transaction Data, p. 6, Fig. 4

**Drawing source**  [SilkCoinGlyph.vue](../_shared/silk-coin/SilkCoinGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "inputs": 154,
  "outputs": 21,
  "bytes": 55000,
  "fee": 0.00095795
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs silk-coin --example public.png
node evaluation/evaluate.mjs silk-coin --reference target.png --index 0
~~~
