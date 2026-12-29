# infuse-matrix

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/infuse-matrix/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `infuse-matrix` · **Catalog anchor** `8cca9ad4f02f-p005-9ce547faa4:4`

INFUSE: Interactive Feature Selection for Predictive Modeling of High Dimensional Data, p. 5, Fig. 5, panel d

**Drawing source**  [InfuseGlyph.vue](../_shared/infuse/InfuseGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{"models":[{"name":"Information Gain","folds":[0.4061477,0.4219921,0.5432884,0.4852673,0.4377955,0.3270485,0.5011118,null,0.5538377,0.4589146]},{"name":"Fisher Score","folds":[0.8281398,0.8439432,0.8808658,0.8122954,0.796492,0.8492179,0.8597877,0.743725,0.8334145,0.8544925]},{"name":"Relative Risk","folds":[null,null,null,null,null,null,null,null,null,null]},{"name":"Odds Ratio","folds":[null,null,null,null,null,null,null,null,null,null]}]}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs infuse-matrix --example public.png
node evaluation/evaluate.mjs infuse-matrix --reference target.png --index 0
~~~
