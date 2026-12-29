# infuse-starburst

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/infuse-starburst/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `infuse-starburst` · **Catalog anchor** `8cca9ad4f02f-p005-9ce547faa4:3`

INFUSE: Interactive Feature Selection for Predictive Modeling of High Dimensional Data, p. 5, Fig. 5, panel c

**Drawing source**  [InfuseGlyph.vue](../_shared/infuse/InfuseGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{"models":[{"name":"Information Gain","folds":[0.4071901,0.4226857,0.5463938,0.4845574,0.4381368,0.3299141,0.5051433,null,0.5567129,0.4587212]},{"name":"Fisher Score","folds":[0.8247411,0.8453491,0.8814541,0.8092972,0.7938183,0.8504827,0.8608153,0.7422441,0.8298723,0.8556726]},{"name":"Relative Risk","folds":[null,null,null,null,null,null,null,null,null,null]},{"name":"Odds Ratio","folds":[null,null,null,null,null,null,null,null,null,null]}]}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs infuse-starburst --example public.png
node evaluation/evaluate.mjs infuse-starburst --reference target.png --index 0
~~~
