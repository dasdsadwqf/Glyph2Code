# silk-flower

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/silk-flower/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `silk-flower` · **Catalog anchor** `61066b206374-p007-c31e6a5e3e:3`

SilkViser: A Visual Explorer of Blockchain-based Cryptocurrency Transaction Data, p. 7, Fig. 5, panel d

**Drawing source**  [SilkCoinGlyph.vue](../_shared/silk-coin/SilkCoinGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs silk-flower --example public.png
node evaluation/evaluate.mjs silk-flower --reference target.png --index 0
~~~
