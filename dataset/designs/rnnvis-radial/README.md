# rnnvis-radial

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/rnnvis-radial/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `rnnvis-radial` · **Catalog anchor** `a46cdc7b1548-p007-9d77278674:1`

Understanding Hidden Memories of Recurrent Neural Networks, p. 7, Fig. 6, panel a

**Drawing source**  [RnnVisGlyph.vue](../_shared/rnn-vis/RnnVisGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"sectors":[{"sweep":0.3486336635841236,"aggregate":11.283932701076097,"change":2.65692138671875,"color":"#1d78b5"},{"sweep":0.48412570741951055,"aggregate":9.736710934208476,"change":-4.695644937831528,"color":"#aec7e8"},{"sweep":0.43128561595892295,"aggregate":9.460753872451516,"change":-10.515911008672788,"color":"#f57f20"},{"sweep":0.4791911563436403,"aggregate":11.508565356660029,"change":3.5589850629311357,"color":"#fcbb78"},{"sweep":0.5121112619534018,"aggregate":7.871701802027595,"change":2.35723856611682,"color":"#2da248"},{"sweep":0.6272783145061396,"aggregate":9.59293597732246,"change":3.496388468972011,"color":"#9ed089"},{"sweep":0.56195978191527,"aggregate":10.976875775357607,"change":14.122766446508713,"color":"#d72a29"},{"sweep":0.5922344919033178,"aggregate":8.013644755392367,"change":-0.1589720906645482,"color":"#f69797"},{"sweep":0.5377867325213956,"aggregate":11.03499681279413,"change":-12.127558094289494,"color":"#9268ac"},{"sweep":1.7084185208279195,"aggregate":10.109795554270278,"change":0.05705410588611315,"color":"#c5b0d6"}]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs rnnvis-radial --example public.png
node evaluation/evaluate.mjs rnnvis-radial --reference target.png --index 0
~~~
