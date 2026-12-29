# infuse-inward

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/infuse-inward/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `infuse-inward` · **Catalog anchor** `8cca9ad4f02f-p005-9ce547faa4:1`

INFUSE: Interactive Feature Selection for Predictive Modeling of High Dimensional Data, p. 5, Fig. 5

**Drawing source**  [InfuseGlyph.vue](../_shared/infuse/InfuseGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{"models":[{"name":"Information Gain","folds":[0.4072145,0.4226729,0.5463748,0.4845218,0.4381279,0.3298843,0.5051556,null,0.5566994,0.4587486]},{"name":"Fisher Score","folds":[0.8247435,0.8453674,0.8814491,0.8092724,0.7938024,0.8505073,0.8608021,0.7422719,0.8298891,0.8556738]},{"name":"Relative Risk","folds":[null,null,null,null,null,null,null,null,null,null]},{"name":"Odds Ratio","folds":[null,null,null,null,null,null,null,null,null,null]}],"featureColor":"#6a3d9a"}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs infuse-inward --example public.png
node evaluation/evaluate.mjs infuse-inward --reference target.png --index 0
~~~
